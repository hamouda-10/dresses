import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, ShieldCheck, Sparkles, Calendar } from 'lucide-react';
import {
  CROP,
  DressItem,
  RENTAL_DURATIONS,
  SHEET_URLS,
  SheetView,
  calcRentalPrice,
  formatEGP,
  preloadSheet,
} from '../data/dresses';
import { GarmentFace } from './GarmentFace';
import { QuickViewLaunch } from './GoldRailHero';

export interface NewCartPayload {
  dress: DressItem;
  size: string;
  durationDays: 3 | 5 | 7;
  eventDate: string;
}

interface QuickViewModalProps {
  launch: QuickViewLaunch | null;
  bagButtonRef: React.RefObject<HTMLButtonElement | null>;
  sheetsFailed: boolean;
  onClose: () => void;
  onAddComplete: (payload: NewCartPayload, railIndex: number | null) => void;
  onBookFitting: (dressName: string) => void;
}

function defaultEventDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 10);
  return d.toISOString().split('T')[0];
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  launch,
  bagButtonRef,
  sheetsFailed,
  onClose,
  onAddComplete,
  onBookFitting,
}) => {
  const [activeView, setActiveView] = useState<'front' | 'back'>('front');
  const [backReady, setBackReady] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [durationDays, setDurationDays] = useState<3 | 5 | 7>(3);
  const [eventDate, setEventDate] = useState<string>(defaultEventDate);
  const [isAdding, setIsAdding] = useState(false);
  const [viewport, setViewport] = useState({ w: 1440, h: 900 });

  const stageRef = useRef<HTMLDivElement | null>(null);
  const activeFaceWrapRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const sync = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    sync();
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, []);

  // Reset modal state whenever a new dress opens
  useEffect(() => {
    if (!launch) return;
    setActiveView('front');
    setSelectedSize(launch.dress.sizes.includes('M') ? 'M' : launch.dress.sizes[0]);
    setDurationDays(3);
    setEventDate(defaultEventDate());
    setIsAdding(false);

    preloadSheet('back').then(() => setBackReady(true));
  }, [launch]);

  // Cleanup any pending timers on unmount
  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  // Lock body scroll & Escape handler while open
  useEffect(() => {
    if (!launch) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isAdding) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [launch, isAdding, onClose]);

  // Compute responsive garment display scale so it always fits beautifully above/beside the panel
  const displayScale = useMemo(() => {
    if (!launch) return 0.65;
    const k = launch.dress.k;
    const maxCropH = Math.max(CROP.front[k][1], CROP.back[k][1]) + 10;
    const isDesktop = viewport.w >= 1024;
    const availH = isDesktop ? Math.min(viewport.h - 140, 740) : Math.min(viewport.h * 0.42, 340);
    const maxScale = isDesktop ? 0.78 : 0.46;
    return Math.max(0.24, Math.min(maxScale, availH / maxCropH));
  }, [launch, viewport]);

  // Smooth fly-in animation when launched from a hanging rail garment
  useEffect(() => {
    if (!launch || !stageRef.current) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const el = stageRef.current;
    el.getAnimations().forEach((a) => a.cancel());

    if (launch.sourceRect) {
      const targetRect = el.getBoundingClientRect();
      if (targetRect.height > 0) {
        const dx = launch.sourceRect.left + launch.sourceRect.width / 2 - (targetRect.left + targetRect.width / 2);
        const dy = launch.sourceRect.top - targetRect.top;
        const sRatio = Math.max(0.3, Math.min(1.2, launch.sourceRect.height / targetRect.height));
        el.animate(
          [
            { transform: `translate(${dx}px, ${dy}px) scale(${sRatio})`, opacity: 0.55 },
            { transform: 'translate(0px, 0px) scale(1)', opacity: 1 },
          ],
          {
            duration: 620,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          }
        );
        return;
      }
    }

    el.animate(
      [
        { transform: 'translateY(18px) scale(0.95)', opacity: 0 },
        { transform: 'translateY(0px) scale(1)', opacity: 1 },
      ],
      {
        duration: 440,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }
    );
  }, [launch]);

  if (!launch) return null;

  const { dress, index, total, railIndex } = launch;
  const rentalPrice = calcRentalPrice(dress.price3Days, durationDays);

  const handleAddToCart = () => {
    if (isAdding) return;
    setIsAdding(true);

    const payload: NewCartPayload = {
      dress,
      size: selectedSize,
      durationDays,
      eventDate,
    };

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      onAddComplete(payload, railIndex);
      onClose();
      return;
    }

    const t1 = window.setTimeout(() => {
      // Clone currently showing garment face and fly it in an arc to the top-nav bag icon
      const faceEl = activeFaceWrapRef.current;
      const bagEl = bagButtonRef.current;

      if (faceEl && bagEl && !sheetsFailed) {
        const srcRect = faceEl.getBoundingClientRect();
        const bagRect = bagEl.getBoundingClientRect();
        const view: SheetView = activeView;
        const [y, h, hookX] = CROP[view][dress.k];
        const clone = document.createElement('div');
        const cloneScale = srcRect.height / (h + 6);

        clone.style.position = 'fixed';
        clone.style.left = `${srcRect.left}px`;
        clone.style.top = `${srcRect.top}px`;
        clone.style.width = `${srcRect.width}px`;
        clone.style.height = `${srcRect.height}px`;
        clone.style.zIndex = '9999';
        clone.style.pointerEvents = 'none';
        clone.style.transformOrigin = '50% 42%';
        clone.style.backgroundImage = `url("${SHEET_URLS[view]}")`;
        clone.style.backgroundSize = `${1360 * cloneScale}px auto`;
        clone.style.backgroundPosition = `${-(hookX - 170) * cloneScale}px ${-y * cloneScale}px`;
        clone.style.backgroundRepeat = 'no-repeat';
        if (dress.colorFilter) {
          clone.style.filter = dress.colorFilter;
        }
        document.body.appendChild(clone);

        const endX = bagRect.left + bagRect.width / 2 - (srcRect.left + srcRect.width / 2);
        const endY = bagRect.top + bagRect.height / 2 - (srcRect.top + srcRect.height * 0.42);
        const endScale = Math.max(0.05, (bagRect.height * 1.55) / Math.max(1, srcRect.height));
        const midScale = (1 + endScale) * 0.42;

        // Close QuickView right as the garment takes flight
        onClose();

        const anim = clone.animate(
          [
            { transform: 'translate(0px, 0px) scale(1)', opacity: 1 },
            {
              transform: `translate(${endX * 0.45}px, ${endY * 0.45 - 84}px) scale(${midScale})`,
              opacity: 0.92,
              offset: 0.45,
            },
            { transform: `translate(${endX}px, ${endY}px) scale(${endScale})`, opacity: 0.35 },
          ],
          {
            duration: 780,
            easing: 'cubic-bezier(0.55, 0.05, 0.35, 1)',
            fill: 'forwards',
          }
        );

        anim.onfinish = () => {
          clone.remove();
          onAddComplete(payload, railIndex);
        };
      } else {
        onClose();
        onAddComplete(payload, railIndex);
      }
    }, 680);

    timersRef.current.push(t1);
  };

  const cropFrontH = (CROP.front[dress.k][1] + 6) * displayScale;
  const cropW = 340 * displayScale;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={dress.name}
      className="fixed inset-0 z-50 bg-[#FAF7F2]/98 backdrop-blur-sm overflow-y-auto"
    >
      {/* Top Close Button */}
      <button
        type="button"
        onClick={() => !isAdding && onClose()}
        className="fixed top-4 left-4 md:top-6 md:left-7 z-30 inline-flex items-center gap-2 h-9 px-4 border border-[#1A1716] bg-[#FAF7F2] text-[#1A1716] text-sm font-medium hover:bg-[#1A1716] hover:text-white transition-colors cursor-pointer"
      >
        <span>إغلاق</span>
        <X className="w-4 h-4" strokeWidth={1.8} />
      </button>

      <div className="min-h-full max-w-6xl mx-auto px-5 md:px-10 py-14 lg:py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Right/Start Visual Column: Hanging Garment + Rod */}
        <div className="lg:col-span-6 relative flex flex-col items-center justify-start pt-8 lg:pt-12">
          {/* Fine dark hanging rod descending from top */}
          <div
            aria-hidden="true"
            className="w-[1.5px] h-10 lg:h-16 bg-[#3B3631]/80 mb-0"
          />

          {/* Garment Stage */}
          <div
            ref={stageRef}
            className="relative flex items-start justify-center"
            style={{
              width: `${cropW}px`,
              height: `${cropFrontH}px`,
            }}
          >
            {/* Front Face */}
            <div
              ref={activeView === 'front' ? activeFaceWrapRef : undefined}
              className="absolute inset-0 transition-opacity duration-250"
              style={{ opacity: activeView === 'front' ? 1 : 0 }}
            >
              <GarmentFace
                k={dress.k}
                view="front"
                scale={displayScale}
                colorFilter={dress.colorFilter}
                colorHex={dress.colorHex}
                sheetsFailed={sheetsFailed}
                centered
                style={{ position: 'relative', left: 0 }}
              />
            </div>

            {/* Back Face */}
            <div
              ref={activeView === 'back' ? activeFaceWrapRef : undefined}
              className="absolute inset-0 transition-opacity duration-250"
              style={{ opacity: activeView === 'back' ? 1 : 0 }}
            >
              <GarmentFace
                k={dress.k}
                view="back"
                scale={displayScale}
                colorFilter={dress.colorFilter}
                colorHex={dress.colorHex}
                sheetsFailed={sheetsFailed}
                centered
                style={{ position: 'relative', left: 0 }}
              />
            </div>

            {/* Soft Studio Floor Shadow */}
            <div
              aria-hidden="true"
              className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-36 h-4 pointer-events-none"
              style={{
                background: 'radial-gradient(closest-side, rgba(70,52,34,0.14), transparent)',
              }}
            />
          </div>
        </div>

        {/* Left/End Info & Rental Configurator Column */}
        <div className="lg:col-span-6 w-full max-w-lg mx-auto lg:mx-0">
          {/* Counter & Unboxed Metadata */}
          <div className="flex items-center gap-2.5 text-xs text-[#8A7F72] tabular-nums">
            <span>
              {String(index).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
            <span aria-hidden="true">·</span>
            <span>{dress.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{dress.fabric}</span>
          </div>

          {/* Ruq'ah Dress Title */}
          <h2 className="font-ruqaa mt-2 text-3xl md:text-4xl font-bold text-[#1A1716] leading-snug">
            {dress.name}
          </h2>

          {/* Rental Price & Refundable Deposit */}
          <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="text-2xl font-bold text-[#1A1716] tabular-nums">
              {formatEGP(rentalPrice)}
            </span>
            <span className="text-sm text-[#746A5E]">
              لمدة {RENTAL_DURATIONS.find((d) => d.days === durationDays)?.label}
            </span>
            <span className="text-xs text-[#746A5E] tabular-nums">
              (+ تأمين مسترد {formatEGP(dress.deposit)})
            </span>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[#5A5148]">
            {dress.description}
          </p>

          {/* Front / Back View Switcher Tabs */}
          <div className="mt-5 flex items-center gap-7 border-b border-[#DDD5C9]">
            <button
              type="button"
              onClick={() => setActiveView('front')}
              className={`pb-2 text-[15px] font-medium transition-colors cursor-pointer whitespace-nowrap border-b-2 -mb-px ${
                activeView === 'front'
                  ? 'border-[#1A1716] text-[#1A1716]'
                  : 'border-transparent text-[#8A7F72] hover:text-[#1A1716]'
              }`}
            >
              عرض الأمام
            </button>
            <button
              type="button"
              onClick={() => {
                if (backReady || sheetsFailed) {
                  setActiveView('back');
                } else {
                  preloadSheet('back').then(() => {
                    setBackReady(true);
                    setActiveView('back');
                  });
                }
              }}
              className={`pb-2 text-[15px] font-medium transition-colors cursor-pointer whitespace-nowrap border-b-2 -mb-px ${
                activeView === 'back'
                  ? 'border-[#1A1716] text-[#1A1716]'
                  : 'border-transparent text-[#8A7F72] hover:text-[#1A1716]'
              }`}
            >
              عرض الخلف
            </button>
          </div>

          {/* Rental Duration Selector */}
          <div className="mt-5">
            <div className="text-xs font-bold text-[#746A5E] mb-2">مدة الإيجار</div>
            <div className="grid grid-cols-3 gap-2.5">
              {RENTAL_DURATIONS.map((opt) => {
                const active = durationDays === opt.days;
                return (
                  <button
                    key={opt.days}
                    type="button"
                    onClick={() => setDurationDays(opt.days)}
                    className={`px-3 py-2.5 rounded-lg border text-right transition-colors cursor-pointer ${
                      active
                        ? 'border-[#0E0D0C] bg-[#0E0D0C] text-white'
                        : 'border-[#DDD5C9] bg-[#FAF7F2] text-[#1A1716] hover:border-[#8A7F72]'
                    }`}
                  >
                    <div className="text-sm font-bold whitespace-nowrap">{opt.label}</div>
                    <div className={`text-[11px] mt-0.5 ${active ? 'text-[#DDD5C9]' : 'text-[#746A5E]'}`}>
                      {opt.note}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size Picker + Event Date */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="text-xs font-bold text-[#746A5E] mb-2">المقاس</div>
              <div className="flex flex-wrap gap-2">
                {dress.sizes.map((sz) => {
                  const active = selectedSize === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`min-w-[46px] h-10 px-2.5 rounded-full border-[1.5px] text-sm font-medium transition-colors cursor-pointer tabular-nums ${
                        active
                          ? 'bg-[#0E0D0C] border-[#0E0D0C] text-white'
                          : 'bg-transparent border-[#DDD5C9] text-[#1A1716] hover:border-[#1A1716]'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="qv-event-date" className="block text-xs font-bold text-[#746A5E] mb-2">
                تاريخ المناسبة
              </label>
              <div className="relative">
                <input
                  id="qv-event-date"
                  type="date"
                  value={eventDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD5C9] bg-[#FDFBF7] text-sm text-[#1A1716] focus:outline-none focus:border-[#1A1716] tabular-nums"
                />
              </div>
            </div>
          </div>

          {/* Reassurance Notes (clean text, no pill clutter) */}
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#6B645B]">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#7F6743]" />
              <span>تنظيف وتعقيم بالبخار مجاناً بعد الإرجاع</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#7F6743]" />
              <span>تعديل وتضييق المقاس مجاناً</span>
            </span>
          </div>

          {/* Primary Add to Cart CTA */}
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isAdding}
            className={`mt-6 w-full h-14 rounded-full text-white text-base font-bold flex items-center justify-center gap-2.5 transition-colors cursor-pointer ${
              isAdding ? 'bg-[#8D8780]' : 'bg-[#0E0D0C] hover:bg-[#2A2623]'
            }`}
          >
            {isAdding ? (
              <>
                <span
                  aria-hidden="true"
                  className="w-4 h-4 rounded-full border-2 border-white/35 border-t-white animate-spinner"
                />
                <span>جاري الإضافة إلى الحقيبة…</span>
              </>
            ) : (
              <span>أضيفي لحقيبة الإيجار · {formatEGP(rentalPrice)}</span>
            )}
          </button>

          {/* Bottom Hairline Meta Row */}
          <div className="mt-5 pt-4 border-t border-[#DDD5C9] flex items-center justify-between gap-4 text-sm">
            <span className="text-[#5A5148] flex items-center gap-2">
              <span
                className="w-3 h-3 rounded-full border border-[#DDD5C9] inline-block"
                style={{ backgroundColor: dress.colorHex }}
              />
              <span>اللون: {dress.colorName}</span>
            </span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onBookFitting(dress.name);
              }}
              className="inline-flex items-center gap-1.5 text-[#1A1716] font-medium underline underline-offset-4 hover:text-[#7F6743] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>احجزي بروفة مجانية للفستان</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

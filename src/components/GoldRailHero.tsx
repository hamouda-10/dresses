import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Search, ShoppingBag, Calendar, ArrowDown } from 'lucide-react';
import {
  CROP,
  DressItem,
  RAIL_ITEMS,
  SHEET_URLS,
  TAG_ROTATIONS,
  formatShortEGP,
  preloadSheet,
} from '../data/dresses';
import { GarmentFace } from './GarmentFace';

export interface QuickViewLaunch {
  dress: DressItem;
  index: number;
  total: number;
  railIndex: number | null;
  sourceRect?: DOMRect | null;
  fromHovered?: boolean;
}

interface GoldRailHeroProps {
  cartCount: number;
  bagPulseKey: number;
  bagButtonRef: React.RefObject<HTMLButtonElement | null>;
  hiddenRailIndex: number | null;
  reappearRailIndex: { index: number; key: number } | null;
  onOpenQuickView: (launch: QuickViewLaunch) => void;
  onOpenCart: () => void;
  onOpenFitting: (dressName?: string) => void;
  onFocusSearch: () => void;
  drawerOpen: boolean;
  qvOpen: boolean;
  sheetsFailed: boolean;
}

interface LayoutMetrics {
  w: number;
  h: number;
  u: number;
  isCompact: boolean;
  railTop: number;
  railSag: number;
  gap: number;
  gs: number;
  start: number;
}

function computeMetrics(w: number, h: number): LayoutMetrics {
  const isCompact = w <= 820;
  const u = isCompact ? Math.min(w / 390, h / 780) : Math.min(w / 1440, h / 900);
  return {
    w,
    h,
    u: Math.max(0.42, u),
    isCompact,
    railTop: isCompact ? 275 : 265,
    railSag: isCompact ? 28 : 72,
    gap: isCompact ? 76 : 114,
    gs: isCompact ? 0.3 : 0.445,
    start: isCompact ? 42 : 98,
  };
}

export const GoldRailHero: React.FC<GoldRailHeroProps> = ({
  cartCount,
  bagPulseKey,
  bagButtonRef,
  hiddenRailIndex,
  reappearRailIndex,
  onOpenQuickView,
  onOpenCart,
  onOpenFitting,
  onFocusSearch,
  drawerOpen,
  qvOpen,
  sheetsFailed,
}) => {
  const heroRef = useRef<HTMLElement | null>(null);
  const railZoneRef = useRef<HTMLDivElement | null>(null);
  const progressThumbRef = useRef<HTMLDivElement | null>(null);

  const garmentNodesRef = useRef<(HTMLDivElement | null)[]>([]);
  const dropNodesRef = useRef<(HTMLDivElement | null)[]>([]);
  const swayNodesRef = useRef<(HTMLDivElement | null)[]>([]);
  const headlineWordsRef = useRef<(HTMLSpanElement | null)[]>([]);

  const [metrics, setMetrics] = useState<LayoutMetrics>(() =>
    typeof window !== 'undefined'
      ? computeMetrics(window.innerWidth, window.innerHeight)
      : computeMetrics(1440, 900)
  );
  const metricsRef = useRef<LayoutMetrics>(metrics);

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const hoveredIdxRef = useRef<number | null>(null);
  const [introReady, setIntroReady] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  // Physics state kept strictly in refs for 60fps rAF loop
  const physRef = useRef({
    target: 0,
    cur: 0,
    vel: 0,
    maxScroll: 1000,
    angles: RAIL_ITEMS.map(() => 0),
    angVels: RAIL_ITEMS.map(() => 0),
    offsets: RAIL_ITEMS.map(() => 0),
    lastTime: 0,
  });

  const dragRef = useRef({
    active: false,
    moved: false,
    pointerId: -1,
    startX: 0,
    startTarget: 0,
    lastX: 0,
    lastT: 0,
    releaseVel: 0,
    justDraggedUntil: 0,
  });

  const reducedMotionRef = useRef(false);

  useEffect(() => {
    hoveredIdxRef.current = hoveredIdx;
  }, [hoveredIdx]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    reducedMotionRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setIsTouchDevice(window.matchMedia('(hover: none)').matches);
  }, []);

  // Resize observer on hero container
  useEffect(() => {
    const updateSize = () => {
      const el = heroRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const next = computeMetrics(rect.width, rect.height);
      metricsRef.current = next;
      setMetrics(next);

      const totalWidth = (2 * next.start + (RAIL_ITEMS.length - 1) * next.gap) * next.u;
      const maxScroll = Math.max(0, totalWidth - next.w);
      physRef.current.maxScroll = maxScroll;
      physRef.current.target = Math.max(0, Math.min(maxScroll, physRef.current.target));
      physRef.current.cur = Math.max(0, Math.min(maxScroll, physRef.current.cur));
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateSize) : null;
    if (ro && heroRef.current) ro.observe(heroRef.current);

    return () => {
      window.removeEventListener('resize', updateSize);
      ro?.disconnect();
    };
  }, []);

  // Preload sheets & trigger staggered drop-in intro once
  useEffect(() => {
    let cancelled = false;
    const triggerIntro = () => {
      if (cancelled) return;
      setIntroReady(true);

      if (reducedMotionRef.current) return;

      const u = metricsRef.current.u;
      // Garments drop onto their hooks left-to-right with alternating swing impulse
      dropNodesRef.current.forEach((node, i) => {
        if (!node) return;
        node.animate(
          [
            { transform: `translateY(${-42 * u}px)`, opacity: 0, filter: 'blur(6px)' },
            { transform: 'translateY(0px)', opacity: 1, filter: 'blur(0px)' },
          ],
          {
            duration: 620,
            delay: Math.min(i * 55, 900),
            easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)',
            fill: 'backwards',
          }
        );
        window.setTimeout(() => {
          if (cancelled) return;
          physRef.current.angVels[i] += i % 2 === 0 ? 1.55 : -1.55;
        }, Math.min(i * 55, 900) + 380);
      });

      // Headline words sharpen out of blur
      headlineWordsRef.current.forEach((word, j) => {
        if (!word) return;
        word.animate(
          [
            { filter: 'blur(10px)', opacity: 0, transform: `translateY(${6 * u}px)` },
            { filter: 'blur(0px)', opacity: 1, transform: 'translateY(0px)' },
          ],
          {
            duration: 780,
            delay: 60 + j * 110,
            easing: 'cubic-bezier(0.25, 0.8, 0.3, 1)',
            fill: 'backwards',
          }
        );
      });
    };

    const failsafe = window.setTimeout(triggerIntro, 2000);
    Promise.all([preloadSheet('side'), preloadSheet('front')]).then(() => {
      window.clearTimeout(failsafe);
      preloadSheet('back');
      triggerIntro();
    });

    return () => {
      cancelled = true;
      window.clearTimeout(failsafe);
    };
  }, []);

  // Reappear drop + sway nudge after Add to Cart closes quick-view
  useEffect(() => {
    if (!reappearRailIndex || reducedMotionRef.current) return;
    const { index } = reappearRailIndex;
    const node = dropNodesRef.current[index];
    if (!node) return;
    const u = metricsRef.current.u;
    node.animate(
      [
        { transform: `translateY(${-24 * u}px)`, opacity: 0 },
        { transform: 'translateY(0px)', opacity: 1 },
      ],
      {
        duration: 520,
        delay: 240,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'backwards',
      }
    );
    window.setTimeout(() => {
      physRef.current.angVels[index] += 1.4;
    }, 340);
  }, [reappearRailIndex]);

  // Main requestAnimationFrame physics loop (inertia, curve placement, neighbor parting, pendulum sway)
  useEffect(() => {
    let rafId = 0;

    const tick = (now: number) => {
      const p = physRef.current;
      const m = metricsRef.current;
      const dt = p.lastTime ? Math.min(3, (now - p.lastTime) / 16.667) : 1;
      p.lastTime = now;

      const prevCur = p.cur;
      p.cur += (p.target - p.cur) * (1 - Math.pow(1 - 0.085, dt));
      p.vel = (p.cur - prevCur) / Math.max(0.01, dt);

      const hov = hoveredIdxRef.current;
      const spreadScale = (m.gs / 0.48) * m.u;
      const spreadSteps = [0, 50, 24, 9, 0];

      const railY = (x: number) => {
        const halfW = m.w / 2 || 1;
        const t = (x - halfW) / halfW;
        return (m.railTop + m.railSag * (1 - t * t)) * m.u;
      };

      const targetAngle = Math.max(-7, Math.min(7, -p.vel * 0.22));
      const noMotion = reducedMotionRef.current;

      for (let i = 0; i < RAIL_ITEMS.length; i++) {
        // Neighbor offset
        let desiredOffset = 0;
        if (hov !== null && i !== hov) {
          const d = i - hov;
          const absD = Math.min(Math.abs(d), 4);
          desiredOffset = Math.sign(d) * spreadSteps[absD] * spreadScale;
        }
        p.offsets[i] += (desiredOffset - p.offsets[i]) * (1 - Math.pow(1 - 0.16, dt));

        // Hook coordinates
        const x = (m.start + i * m.gap) * m.u - p.cur + p.offsets[i];
        const y = railY(x) - 3 * m.u;

        const gEl = garmentNodesRef.current[i];
        if (gEl) {
          gEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
        }

        // Pendulum spring sway
        if (!noMotion) {
          let av = p.angVels[i];
          let a = p.angles[i];
          av += (targetAngle - a) * 0.05 * dt;
          av *= Math.pow(0.88, dt);
          a += av * dt;
          p.angVels[i] = av;
          p.angles[i] = a;

          const sEl = swayNodesRef.current[i];
          if (sEl) {
            sEl.style.transform = `rotate(${a.toFixed(3)}deg)`;
          }
        }
      }

      // Progress thumb
      if (progressThumbRef.current) {
        const ratio = p.maxScroll > 0 ? p.cur / p.maxScroll : 0;
        // In RTL, move cleanly from right to left (or left percentage matching visual rail progression)
        progressThumbRef.current.style.left = `${(ratio * 42).toFixed(2)}%`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Glide rail programmatically (arrows or keyboard)
  const glideBy = useCallback((deltaSteps: number) => {
    const m = metricsRef.current;
    const p = physRef.current;
    const next = p.target + deltaSteps * m.gap * m.u;
    p.target = Math.max(0, Math.min(p.maxScroll, next));
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (qvOpen || drawerOpen) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        glideBy(1.5);
      } else if (e.key === 'ArrowLeft') {
        glideBy(-1.5);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [glideBy, qvOpen, drawerOpen]);

  // Horizontal wheel / trackpad swipe over the rail (keeps vertical page scroll smooth!)
  useEffect(() => {
    const el = railZoneRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (qvOpen || drawerOpen) return;
      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);
      // Horizontal trackpad scroll or Shift + vertical wheel glides the rail
      if (absX > absY * 0.6 || e.shiftKey) {
        e.preventDefault();
        const delta = e.shiftKey && absX < 1 ? e.deltaY : e.deltaX;
        const p = physRef.current;
        p.target = Math.max(0, Math.min(p.maxScroll, p.target + delta * 0.95));
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [qvOpen, drawerOpen]);

  // Pointer drag with fling inertia on the rail zone
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const d = dragRef.current;
    d.active = true;
    d.moved = false;
    d.pointerId = e.pointerId;
    d.startX = e.clientX;
    d.startTarget = physRef.current.target;
    d.lastX = e.clientX;
    d.lastT = performance.now();
    d.releaseVel = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      setIsDragging(true);
      setHoveredIdx(null);
      try {
        railZoneRef.current?.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
    if (d.moved) {
      const now = performance.now();
      const dt = Math.max(1, now - d.lastT);
      d.releaseVel = (e.clientX - d.lastX) / dt;
      d.lastX = e.clientX;
      d.lastT = now;

      const p = physRef.current;
      p.target = Math.max(0, Math.min(p.maxScroll, d.startTarget - dx * 1.15));
    }
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;
    d.active = false;
    if (d.moved) {
      setIsDragging(false);
      d.justDraggedUntil = performance.now() + 180;
      const p = physRef.current;
      p.target = Math.max(0, Math.min(p.maxScroll, p.target - d.releaseVel * 260));
      try {
        railZoneRef.current?.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
  };

  const handleGarmentClick = (i: number, dress: DressItem, e: React.MouseEvent<HTMLButtonElement>) => {
    if (performance.now() < dragRef.current.justDraggedUntil) return;

    // On touch devices: first tap turns the dress, second tap opens quick-view
    if (isTouchDevice && hoveredIdx !== i) {
      setHoveredIdx(i);
      return;
    }

    const wasHovered = hoveredIdx === i;
    const garmentEl = garmentNodesRef.current[i];
    const faceSelector = wasHovered ? '.rail-face-front' : '.rail-face-side';
    const faceEl = garmentEl?.querySelector(faceSelector) as HTMLElement | null;
    const rect = faceEl?.getBoundingClientRect() || e.currentTarget.getBoundingClientRect();

    onOpenQuickView({
      dress,
      index: i + 1,
      total: RAIL_ITEMS.length,
      railIndex: i,
      sourceRect: rect,
      fromHovered: wasHovered,
    });
  };

  // Compute SVG quadratic gold rail path
  const y0 = metrics.railTop * metrics.u;
  const yMid = (metrics.railTop + metrics.railSag) * metrics.u;
  const yc = 2 * yMid - y0;
  const railPath = `M 0 ${y0} Q ${metrics.w / 2} ${yc} ${metrics.w} ${y0}`;
  const railShadowPath = `M 0 ${y0 + 4 * metrics.u} Q ${metrics.w / 2} ${yc + 4 * metrics.u} ${metrics.w} ${y0 + 4 * metrics.u}`;
  const railHighlightPath = `M 0 ${y0 - 1.3 * metrics.u} Q ${metrics.w / 2} ${yc - 1.3 * metrics.u} ${metrics.w} ${y0 - 1.3 * metrics.u}`;

  const scale = metrics.gs * metrics.u;
  const hoveredDress = hoveredIdx !== null ? RAIL_ITEMS[hoveredIdx] : null;

  return (
    <section
      ref={heroRef}
      id="rail"
      aria-label="شماعة دار فيريل الذهبية"
      style={{ '--u': `${metrics.u}px` } as React.CSSProperties}
      className={`relative w-full h-[100svh] min-h-[600px] max-h-[1040px] overflow-hidden bg-[#FAF7F2] select-none transition-all duration-500 ${
        qvOpen ? 'opacity-0 blur-[8px] pointer-events-none' : 'opacity-100 blur-0'
      }`}
    >
      {/* 1. Utility Bar (Desktop & Tablet) */}
      <div className="hidden md:flex items-center justify-between px-10 lg:px-12 h-8 bg-[#EFEBE4] border-b border-[#E5DEC9]/60 text-[13px] text-[#6B655D]">
        <div className="flex items-center gap-3">
          <span>التوصيل لجميع محافظات مصر</span>
          <span aria-hidden="true" className="text-[#A39C92]">|</span>
          <span>الدفع فودافون كاش · إنستاباي · ميزة · فوري</span>
        </div>
        <div className="flex items-center">
          <a href="#ateliers" className="hover:text-[#1A1716] transition-colors whitespace-nowrap">
            فروع الأتيليه
          </a>
          <span aria-hidden="true" className="mx-3.5 text-[#A39C92]">|</span>
          <a href="#how-it-works" className="hover:text-[#1A1716] transition-colors whitespace-nowrap">
            العناية والتعقيم
          </a>
          <span aria-hidden="true" className="mx-3.5 text-[#A39C92]">|</span>
          <a href="#catalog" className="hover:text-[#1A1716] transition-colors whitespace-nowrap">
            كتالوج الفساتين
          </a>
          <span aria-hidden="true" className="mx-3.5 text-[#A39C92]">|</span>
          <button
            type="button"
            onClick={() => onOpenFitting()}
            className="hover:text-[#1A1716] transition-colors whitespace-nowrap cursor-pointer"
          >
            حجز بروفة مجانية
          </button>
        </div>
      </div>

      {/* 2. Main Navigation Bar (Strict 3-Zone Contract) */}
      <header className="relative z-30 flex items-center justify-between gap-4 sm:gap-8 px-5 md:px-10 lg:px-12 h-16 md:h-[72px]">
        {/* Zone 1: Brand Wordmark in Aref Ruqaa */}
        <a
          href="#rail"
          className="font-ruqaa text-[26px] md:text-[32px] font-bold text-[#1A1716] leading-none whitespace-nowrap shrink-0 tracking-normal"
        >
          دار فيريل
        </a>

        {/* Zone 2: Primary Nav Links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-7 lg:gap-9 text-[15px] font-medium text-[#3C3630]"
        >
          <a href="#rail" className="hover:text-[#1A1716] transition-colors whitespace-nowrap shrink-0">
            الشماعة الذهبية
          </a>
          <a href="#catalog" className="hover:text-[#1A1716] transition-colors whitespace-nowrap shrink-0">
            جميع الفساتين
          </a>
          <a href="#how-it-works" className="hover:text-[#1A1716] transition-colors whitespace-nowrap shrink-0">
            طريقة التأجير
          </a>
          <a href="#ateliers" className="hover:text-[#1A1716] transition-colors whitespace-nowrap shrink-0">
            فروع مصر
          </a>
        </nav>

        {/* Zone 3: Action Tools (Search, Fitting, Bag with Badge) */}
        <div className="flex items-center gap-3 md:gap-5 shrink-0">
          <button
            type="button"
            onClick={onFocusSearch}
            aria-label="ابحثي عن فستان"
            className="hidden sm:flex items-center gap-2.5 h-10 px-4 rounded-full bg-[#EDE8DF] hover:bg-[#E4DDD1] text-[#6B645B] text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <Search className="w-4 h-4 text-[#2A2420]" strokeWidth={1.8} />
            <span>ابحثي عن فستان</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenFitting()}
            aria-label="حجز بروفة في الأتيليه"
            title="حجز بروفة مجانية"
            className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full text-[#1A1716] hover:bg-[#EDE8DF]/70 transition-colors cursor-pointer"
          >
            <Calendar className="w-[20px] h-[20px]" strokeWidth={1.65} />
          </button>

          <button
            ref={bagButtonRef}
            type="button"
            onClick={onOpenCart}
            aria-label={`حقيبة الإيجار، ${cartCount} فساتين`}
            className="relative flex items-center justify-center w-11 h-11 rounded-full text-[#1A1716] hover:bg-[#EDE8DF]/70 transition-colors cursor-pointer"
          >
            <span
              key={`bag-${bagPulseKey}`}
              className={bagPulseKey > 0 ? 'animate-bag-bounce inline-flex' : 'inline-flex'}
            >
              <ShoppingBag className="w-[22px] h-[22px]" strokeWidth={1.65} />
            </span>
            <span
              key={`badge-${bagPulseKey}-${cartCount}`}
              className={`absolute top-1 left-0.5 min-w-[19px] h-[19px] px-1 rounded-full bg-[#0E0D0C] text-white text-[11px] font-bold flex items-center justify-center tabular-nums leading-none ${
                bagPulseKey > 0 ? 'animate-badge-pop' : ''
              }`}
            >
              {cartCount}
            </span>
          </button>
        </div>
      </header>

      {/* 3. Studio Eyebrow & Ruq'ah Calligraphic Headline */}
      <div className="relative z-20 flex flex-col items-center text-center px-4 pt-3 md:pt-5 pointer-events-none">
        <div className="flex items-center justify-center gap-3 md:gap-4 text-[11px] md:text-[13px] font-bold tracking-wide text-[#5A5148]">
          <span>تشكيلة الموسم الجديد</span>
          <span aria-hidden="true" className="w-px h-3 bg-[#C9C0B3]" />
          <span className="text-[#8A7F72] font-medium">زفاف · خطوبة · سهرة · محجبات</span>
        </div>

        <h1 className="font-ruqaa mt-2 md:mt-3 text-[34px] sm:text-[46px] md:text-[58px] lg:text-[66px] font-bold leading-[1.2] text-balance">
          <span
            ref={(el) => { headlineWordsRef.current[0] = el; }}
            className="inline-block ml-[0.22em] text-[#141210]"
          >
            فساتين
          </span>
          <span
            ref={(el) => { headlineWordsRef.current[1] = el; }}
            className="inline-block ml-[0.22em] text-[#54493F]"
          >
            تليق
          </span>
          <span
            ref={(el) => { headlineWordsRef.current[2] = el; }}
            className="inline-block ml-[0.22em] text-[#75675A]"
          >
            بأجمل
          </span>
          <span
            ref={(el) => { headlineWordsRef.current[3] = el; }}
            className="inline-block bg-gradient-to-l from-[#9D8B7A] to-[#C2B09B] bg-clip-text text-transparent"
          >
            لياليكِ.
          </span>
        </h1>
      </div>

      {/* 4. The Curved Gold Rail & 24 Hanging Garments */}
      <div
        ref={railZoneRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        dir="ltr"
        style={{
          touchAction: 'pan-y',
        }}
        className={`absolute inset-0 z-10 ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Full-width Curved Brushed Gold SVG Tube */}
        <svg
          width={metrics.w}
          height={metrics.h}
          viewBox={`0 0 ${metrics.w} ${metrics.h}`}
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="verrelGoldRail" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E9DCBC" />
              <stop offset="45%" stopColor="#C2A877" />
              <stop offset="100%" stopColor="#7F6743" />
            </linearGradient>
          </defs>
          <path
            d={railShadowPath}
            fill="none"
            stroke="rgba(80,60,35,0.12)"
            strokeWidth={3 * metrics.u}
            strokeLinecap="round"
          />
          <path
            d={railPath}
            fill="none"
            stroke="url(#verrelGoldRail)"
            strokeWidth={5.2 * metrics.u}
            strokeLinecap="round"
          />
          <path
            d={railHighlightPath}
            fill="none"
            stroke="rgba(255,247,226,0.85)"
            strokeWidth={1.1 * metrics.u}
            strokeLinecap="round"
          />
        </svg>

        {/* 24 Hanging Dresses Along the Curved Rail */}
        {RAIL_ITEMS.map((dress, i) => {
          const [, sideH] = CROP.side[dress.k];
          const garmentHeight = (sideH + 6) * scale;
          const isHovered = hoveredIdx === i;
          const isHidden = hiddenRailIndex === i;
          const tagAngle = TAG_ROTATIONS[i % TAG_ROTATIONS.length];
          const shadowW = 110 * (metrics.gs / 0.48) * metrics.u;

          return (
            <div
              key={`${dress.id}-${i}`}
              ref={(el) => { garmentNodesRef.current[i] = el; }}
              className={`rail-garment ${isHovered ? 'is-hovered' : ''} ${
                isHidden ? 'is-hidden-for-qv' : ''
              }`}
              style={{
                opacity: introReady ? (isHidden ? 0 : 1) : 0,
              }}
            >
              {/* Soft studio floor shadow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute"
                style={{
                  width: `${shadowW}px`,
                  height: `${16 * metrics.u}px`,
                  left: `${-shadowW / 2}px`,
                  top: `${garmentHeight + 4 * metrics.u}px`,
                  background: 'radial-gradient(closest-side, rgba(70,52,34,0.13), transparent)',
                }}
              />

              {/* Drop intro container */}
              <div ref={(el) => { dropNodesRef.current[i] = el; }}>
                {/* Pendulum sway container (origin at hook 0 0) */}
                <div ref={(el) => { swayNodesRef.current[i] = el; }} className="rail-sway">
                  {/* Hover lift + 3D perspective container */}
                  <div
                    className="rail-lift"
                    style={{ perspective: `${700 * metrics.u}px` }}
                  >
                    {/* Side Profile Face */}
                    <GarmentFace
                      k={dress.k}
                      view="side"
                      scale={scale}
                      colorFilter={dress.colorFilter}
                      colorHex={dress.colorHex}
                      sheetsFailed={sheetsFailed}
                      className="rail-face rail-face-side"
                    />

                    {/* Front View Face (reveals when hovered/tapped) */}
                    <GarmentFace
                      k={dress.k}
                      view="front"
                      scale={scale}
                      colorFilter={dress.colorFilter}
                      colorHex={dress.colorHex}
                      sheetsFailed={sheetsFailed}
                      className="rail-face rail-face-front"
                    />

                    {/* Cream Paper Price Tag in EGP */}
                    <div
                      aria-hidden="true"
                      dir="rtl"
                      className="pointer-events-none absolute flex items-center justify-center bg-[#F6F1E7] text-[#2A2420] font-bold tabular-nums"
                      style={{
                        left: `${-8 * metrics.u}px`,
                        top: `${52 * metrics.u}px`,
                        minWidth: `${44 * metrics.u}px`,
                        height: `${21 * metrics.u}px`,
                        paddingInline: `${4 * metrics.u}px`,
                        borderRadius: `${2 * metrics.u}px`,
                        fontSize: `${8.8 * metrics.u}px`,
                        boxShadow: `0 ${1 * metrics.u}px ${3 * metrics.u}px rgba(60,45,30,0.18)`,
                        transform: `rotate(${tagAngle}deg)`,
                      }}
                    >
                      <span
                        className="absolute rounded-full bg-[#B9AE9C]"
                        style={{
                          width: `${2.4 * metrics.u}px`,
                          height: `${2.4 * metrics.u}px`,
                          top: `${2.2 * metrics.u}px`,
                          left: '50%',
                          transform: 'translateX(-50%)',
                        }}
                      />
                      <span style={{ marginTop: `${2.5 * metrics.u}px` }}>
                        {formatShortEGP(dress.price3Days)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Interactive Hit Button */}
              <button
                type="button"
                aria-label={`${dress.name}، ${formatShortEGP(dress.price3Days)}`}
                onMouseEnter={() => {
                  if (!isTouchDevice && !dragRef.current.moved) {
                    setHoveredIdx(i);
                  }
                }}
                onMouseLeave={() => {
                  if (!isTouchDevice) {
                    setHoveredIdx((cur) => (cur === i ? null : cur));
                  }
                }}
                onFocus={() => setHoveredIdx(i)}
                onBlur={() => setHoveredIdx((cur) => (cur === i ? null : cur))}
                onClick={(e) => handleGarmentClick(i, dress, e)}
                className="pointer-events-auto absolute top-0 cursor-pointer bg-transparent border-0 focus-visible:outline-2 focus-visible:outline-[#7F6743] focus-visible:outline-offset-2 rounded"
                style={{
                  left: `${(-metrics.gap * metrics.u) / 2}px`,
                  width: `${metrics.gap * metrics.u}px`,
                  height: `${Math.max(garmentHeight, 180 * metrics.u)}px`,
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Subtle Left & Right Rail Glide Controls */}
      <button
        type="button"
        onClick={() => glideBy(-2.5)}
        aria-label="تحريك الشماعة لليسار"
        className="absolute left-3 md:left-6 top-[56%] -translate-y-1/2 z-20 w-10 h-10 md:w-11 md:h-11 rounded-full bg-[#FAF7F2]/90 border border-[#DDD5C9] text-[#1A1716] hover:bg-[#EFEBE4] flex items-center justify-center transition-colors shadow-sm cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" strokeWidth={1.7} />
      </button>
      <button
        type="button"
        onClick={() => glideBy(2.5)}
        aria-label="تحريك الشماعة لليمين"
        className="absolute right-3 md:right-6 top-[56%] -translate-y-1/2 z-20 w-10 h-10 md:w-11 md:h-11 rounded-full bg-[#FAF7F2]/90 border border-[#DDD5C9] text-[#1A1716] hover:bg-[#EFEBE4] flex items-center justify-center transition-colors shadow-sm cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" strokeWidth={1.7} />
      </button>

      {/* 5. Hero Footer Strip (Hint / Hovered Dress Info + Progress Track + Catalog CTA) */}
      <div className="absolute bottom-5 md:bottom-8 inset-x-5 md:inset-x-10 lg:inset-x-12 z-20 flex flex-col md:flex-row items-center md:items-end justify-between gap-4 pointer-events-none">
        {/* Right side (RTL start): Hint / Hovered Garment Name & Price */}
        <div className="relative h-12 w-full md:w-[360px] flex items-center justify-center md:justify-start">
          {/* Default Studio Hint */}
          <div
            className={`absolute inset-0 flex items-center justify-center md:justify-start gap-3 text-[13px] md:text-[14px] text-[#776D63] transition-all duration-300 ${
              hoveredDress ? 'opacity-0 -translate-y-1.5' : 'opacity-100 translate-y-0'
            }`}
          >
            <span aria-hidden="true" className="hidden sm:inline-block w-6 h-px bg-[#8E857A]" />
            <span>
              {isTouchDevice
                ? 'اسحبي الشماعة · المسي الفستان ليلتفت إليكِ'
                : 'اسحبي الشماعة · مرّري على أي فستان واضغطي للإيجار'}
            </span>
          </div>

          {/* Hovered Dress Details */}
          <div
            className={`absolute inset-0 flex flex-col justify-center items-center md:items-start transition-all duration-300 ${
              hoveredDress ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1.5'
            }`}
          >
            <div className="font-ruqaa text-[19px] md:text-[21px] font-bold text-[#1A1716] leading-tight">
              {hoveredDress?.name}
            </div>
            <div className="text-[13px] text-[#746A5E] flex items-center gap-2 tabular-nums">
              <span>{hoveredDress?.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-bold text-[#1A1716]">
                {hoveredDress ? `${formatShortEGP(hoveredDress.price3Days)} / ٣ أيام` : ''}
              </span>
            </div>
          </div>
        </div>

        {/* Center: Minimalist Progress Bar */}
        <div
          dir="ltr"
          className="relative w-28 md:w-36 h-[2px] bg-[#DCD4C8] overflow-hidden shrink-0"
          aria-hidden="true"
        >
          <div
            ref={progressThumbRef}
            className="absolute top-0 bottom-0 w-[58%] bg-[#1A1716]"
            style={{ left: '0%' }}
          />
        </div>

        {/* Left side (RTL end): Editorial Line + Scroll to Full Collection */}
        <div className="flex flex-col items-center md:items-end text-center md:text-left pointer-events-auto">
          <p className="hidden md:block text-[14px] font-bold text-[#1A1716] leading-snug">
            أرقى خامات الحرير والستان الإيطالي.
            <br />
            <span className="font-medium text-[#5A5148]">تعديل مقاس مجاني قبل استلامكِ.</span>
          </p>
          <a
            href="#catalog"
            className="mt-1 md:mt-2.5 inline-flex items-center gap-2 text-[13.5px] font-bold text-[#1A1716] border-b border-[#1A1716] pb-1 hover:text-[#7F6743] hover:border-[#7F6743] transition-colors whitespace-nowrap"
          >
            <span>تصفحي الكتالوج الكامل (٢٠ فستان)</span>
            <ArrowDown className="w-3.5 h-3.5" strokeWidth={2} />
          </a>
        </div>
      </div>

      {/* Preload hint for browser */}
      <link rel="preload" as="image" href={SHEET_URLS.front} />
    </section>
  );
};

import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, Eye } from 'lucide-react';
import {
  CATEGORIES,
  COLOR_GROUPS,
  CROP,
  ColorGroup,
  DRESS_CATALOG,
  DressCategory,
  DressItem,
  formatEGP,
} from '../data/dresses';
import { GarmentFace } from './GarmentFace';
import { QuickViewLaunch } from './GoldRailHero';

interface CatalogSectionProps {
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  sheetsFailed: boolean;
  onOpenQuickView: (launch: QuickViewLaunch) => void;
}

type SortKey = 'featured' | 'price-asc' | 'price-desc';

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  searchInputRef,
  sheetsFailed,
  onOpenQuickView,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<DressCategory>('all');
  const [selectedColor, setSelectedColor] = useState<ColorGroup>('all');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('featured');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const filteredDresses = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = DRESS_CATALOG.filter((d) => {
      if (selectedCategory !== 'all' && d.category !== selectedCategory) return false;
      if (selectedColor !== 'all' && d.colorGroup !== selectedColor) return false;
      if (q) {
        const hay = `${d.name} ${d.subtitle} ${d.categoryLabel} ${d.colorName} ${d.fabric}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.price3Days - b.price3Days);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.price3Days - a.price3Days);
    }

    return list;
  }, [selectedCategory, selectedColor, query, sortBy]);

  const handleCardOpen = (dress: DressItem, idx: number, e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onOpenQuickView({
      dress,
      index: idx + 1,
      total: filteredDresses.length,
      railIndex: null,
      sourceRect: rect,
      fromHovered: false,
    });
  };

  return (
    <section
      id="catalog"
      className="relative bg-[#FAF7F2] border-t border-[#DDD5C9]/80 py-16 md:py-24 px-5 md:px-10 lg:px-12"
    >
      <div className="max-w-[1340px] mx-auto">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#DDD5C9]">
          <div>
            <p className="text-xs font-bold tracking-wide text-[#7F6743]">
              كتالوج دار فيريل الكامل · ٢٠ موديلاً متاحاً للإيجار الفوري
            </p>
            <h2 className="font-ruqaa mt-2 text-3xl sm:text-4xl md:text-5xl font-bold text-[#1A1716] leading-snug text-balance">
              اختاري فستانكِ لكل مناسبة في مصر
            </h2>
          </div>

          <p className="max-w-md text-sm md:text-[15px] text-[#6B645B] leading-relaxed">
            تشكيلة متجددة من فساتين الزفاف، الخطوبة، السهرة، سواريه المحجبات، كتب الكتاب وليلة الحنة — جميعها معقمة بالبخار ومجهزة لتعديل المقاس مجاناً.
          </p>
        </div>

        {/* Category Filter Tabs (Functional single-line segmented buttons) */}
        <div className="mt-7 flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            const count =
              cat.id === 'all'
                ? DRESS_CATALOG.length
                : DRESS_CATALOG.filter((d) => d.category === cat.id).length;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 ${
                  active
                    ? 'bg-[#0E0D0C] text-white'
                    : 'bg-[#EFEBE4] text-[#3C3630] hover:bg-[#E5DEC9]'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`text-xs tabular-nums ${
                    active ? 'text-[#C2B7A8]' : 'text-[#8A7F72]'
                  }`}
                >
                  ({count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Search, Color Swatches & Sort Toolbar */}
        <div className="mt-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-[#746A5E] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.8}
            />
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحثي بالاسم، اللون، أو المناسبة (مثال: زفاف، محجبات، عنابي)…"
              className="w-full h-11 pr-11 pl-4 rounded-lg bg-[#EFEBE4]/80 border border-[#DDD5C9] text-sm text-[#1A1716] placeholder:text-[#8A7F72] focus:outline-none focus:border-[#1A1716] transition-colors"
            />
          </div>

          {/* Color Filter Swatches + Sort */}
          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              <span className="text-xs font-bold text-[#746A5E] whitespace-nowrap ml-1">
                اللون:
              </span>
              {COLOR_GROUPS.map((cg) => {
                const active = selectedColor === cg.id;
                return (
                  <button
                    key={cg.id}
                    type="button"
                    onClick={() => setSelectedColor(cg.id)}
                    title={cg.label}
                    className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'border-[#1A1716] bg-[#1A1716] text-white'
                        : 'border-[#DDD5C9] bg-[#FAF7F2] text-[#4A423B] hover:border-[#8A7F72]'
                    }`}
                  >
                    {cg.id !== 'all' && (
                      <span
                        className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: cg.hex }}
                      />
                    )}
                    <span>{cg.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <SlidersHorizontal className="w-4 h-4 text-[#746A5E]" />
              <select
                aria-label="ترتيب الفساتين"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                className="h-9 px-3 rounded-lg border border-[#DDD5C9] bg-[#FAF7F2] text-xs font-medium text-[#1A1716] focus:outline-none focus:border-[#1A1716] cursor-pointer"
              >
                <option value="featured">الأكثر طلباً في مصر</option>
                <option value="price-asc">السعر: من الأقل للأعلى</option>
                <option value="price-desc">السعر: من الأعلى للأقل</option>
              </select>
            </div>
          </div>
        </div>

        {/* Dress Grid (Uniform Editorial Cards) */}
        {filteredDresses.length === 0 ? (
          <div className="py-20 text-center border border-[#DDD5C9] rounded-xl bg-[#FDFBF7]">
            <p className="font-ruqaa text-2xl text-[#1A1716]">
              لم نجد فستاناً يطابق بحثكِ حالياً
            </p>
            <p className="mt-2 text-sm text-[#746A5E]">
              جرّبي مسح البحث أو اختيار قسم آخر لعرض جميع موديلاتنا المتاحة.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSelectedColor('all');
                setQuery('');
              }}
              className="mt-5 px-6 py-2.5 rounded-full bg-[#0E0D0C] text-white text-sm font-medium hover:bg-[#2A2623] transition-colors cursor-pointer"
            >
              عرض جميع الفساتين
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filteredDresses.map((dress, idx) => {
              const isCardHovered = hoveredId === dress.id;
              const cropH = Math.max(CROP.front[dress.k][1], CROP.back[dress.k][1]) + 6;
              // Fit uniformly into a crisp 320px tall showcase studio frame
              const cardScale = Math.min(0.42, 310 / cropH);

              return (
                <article
                  key={dress.id}
                  onMouseEnter={() => setHoveredId(dress.id)}
                  onMouseLeave={() => setHoveredId((cur) => (cur === dress.id ? null : cur))}
                  className="group flex flex-col bg-[#FDFBF7] border border-[#E6DFD3] rounded-xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#C2A877]"
                >
                  {/* Studio Hanging Garment Display Frame */}
                  <button
                    type="button"
                    onClick={(e) => handleCardOpen(dress, idx, e)}
                    aria-label={`معاينة ${dress.name}`}
                    className="relative w-full aspect-[4/5] bg-[#F3EEE6] flex flex-col items-center justify-start pt-5 overflow-hidden cursor-pointer border-0"
                  >
                    {/* Subtle hanging hook bar */}
                    <div
                      aria-hidden="true"
                      className="w-16 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#C2A877] to-transparent mb-1 opacity-80"
                    />

                    {/* Front & Back Crossfade Studio Garment */}
                    <div
                      className="relative flex items-start justify-center"
                      style={{
                        width: `${340 * cardScale}px`,
                        height: `${(CROP.front[dress.k][1] + 6) * cardScale}px`,
                      }}
                    >
                      <div
                        className="absolute inset-0 transition-opacity duration-300"
                        style={{ opacity: isCardHovered ? 0 : 1 }}
                      >
                        <GarmentFace
                          k={dress.k}
                          view="front"
                          scale={cardScale}
                          colorFilter={dress.colorFilter}
                          colorHex={dress.colorHex}
                          sheetsFailed={sheetsFailed}
                          centered
                          style={{ position: 'relative', left: 0 }}
                        />
                      </div>
                      <div
                        className="absolute inset-0 transition-opacity duration-300"
                        style={{ opacity: isCardHovered ? 1 : 0 }}
                      >
                        <GarmentFace
                          k={dress.k}
                          view="back"
                          scale={cardScale}
                          colorFilter={dress.colorFilter}
                          colorHex={dress.colorHex}
                          sheetsFailed={sheetsFailed}
                          centered
                          style={{ position: 'relative', left: 0 }}
                        />
                      </div>
                    </div>

                    {/* Soft Floor Shadow */}
                    <div
                      aria-hidden="true"
                      className="absolute bottom-6 left-1/2 -translate-x-1/2 w-28 h-3.5 pointer-events-none"
                      style={{
                        background:
                          'radial-gradient(closest-side, rgba(70,52,34,0.12), transparent)',
                      }}
                    />

                    {/* Subtle View Indicator on Hover */}
                    <span className="absolute bottom-3 left-3 text-[11px] font-medium text-[#6B645B] opacity-0 group-hover:opacity-100 transition-opacity">
                      {isCardHovered ? 'عرض الخلف · اضغطي للتفاصيل' : ''}
                    </span>
                  </button>

                  {/* Card Details (Strict Unboxed Metadata + Ruq'ah Title + Tabular EGP Price) */}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#746A5E]">
                        <span>{dress.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{dress.colorName}</span>
                      </div>

                      <h3 className="font-ruqaa mt-1.5 text-[22px] font-bold text-[#1A1716] leading-snug">
                        <button
                          type="button"
                          onClick={(e) => handleCardOpen(dress, idx, e)}
                          className="text-right hover:text-[#7F6743] transition-colors cursor-pointer"
                        >
                          {dress.name}
                        </button>
                      </h3>

                      <p className="mt-1 text-xs text-[#746A5E] line-clamp-1">
                        {dress.fabric} · المقاسات: {dress.sizes.join(' / ')}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#ECE6DC] flex items-center justify-between gap-3">
                      <div className="tabular-nums">
                        <span className="text-base font-bold text-[#1A1716]">
                          {formatEGP(dress.price3Days)}
                        </span>
                        <span className="text-xs text-[#746A5E] mr-1.5">/ ٣ أيام</span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => handleCardOpen(dress, idx, e)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0E0D0C] text-white text-xs font-bold hover:bg-[#2A2623] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>معاينة وحجز</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

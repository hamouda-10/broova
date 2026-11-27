import React, { useMemo, useState } from 'react';
import { RotateCcw, Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import {
  CATEGORY_OPTIONS,
  COLOR_OPTIONS,
  DRESSES,
  DressCategory,
  DressColorGroup,
  DressFabric,
  DressItem,
  DressSize,
  FABRIC_OPTIONS,
  SIZE_OPTIONS,
  formatEgp,
} from '../data/dresses';
import { DressThumbnail } from './DressThumbnail';

interface AdvancedCatalogSectionProps {
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  selectedCategory: 'all' | DressCategory;
  onCategoryChange: (cat: 'all' | DressCategory) => void;
  baggedDressIds: Set<string>;
  onSelectDress: (dress: DressItem) => void;
}

type SortOption = 'featured' | 'price_asc' | 'price_desc';

export const AdvancedCatalogSection: React.FC<AdvancedCatalogSectionProps> = ({
  searchQuery,
  onSearchQueryChange,
  selectedCategory,
  onCategoryChange,
  baggedDressIds,
  onSelectDress,
}) => {
  const [selectedColor, setSelectedColor] = useState<'all' | DressColorGroup>('all');
  const [selectedFabric, setSelectedFabric] = useState<'all' | DressFabric>('all');
  const [selectedSize, setSelectedSize] = useState<'all' | DressSize>('all');
  const [maxPrice, setMaxPrice] = useState<number>(7500);
  const [pureWhiteOnly, setPureWhiteOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [filtersExpanded, setFiltersExpanded] = useState(true);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'all' ||
    selectedColor !== 'all' ||
    selectedFabric !== 'all' ||
    selectedSize !== 'all' ||
    maxPrice < 7500 ||
    pureWhiteOnly;

  const resetFilters = () => {
    onSearchQueryChange('');
    onCategoryChange('all');
    setSelectedColor('all');
    setSelectedFabric('all');
    setSelectedSize('all');
    setMaxPrice(7500);
    setPureWhiteOnly(false);
    setSortBy('featured');
  };

  const filteredDresses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = DRESSES.filter((dress) => {
      if (selectedCategory !== 'all' && dress.category !== selectedCategory) return false;
      if (selectedColor !== 'all' && dress.colorGroup !== selectedColor) return false;
      if (selectedFabric !== 'all' && dress.fabric !== selectedFabric) return false;
      if (selectedSize !== 'all' && !dress.sizes.includes(selectedSize)) return false;
      if (dress.priceEgp > maxPrice) return false;
      if (pureWhiteOnly && dress.colorGroup !== 'pure_white') return false;

      if (q) {
        const haystack = [
          dress.name,
          dress.subtitle,
          dress.silhouette,
          dress.categoryLabel,
          dress.colorName,
          dress.fabric,
          dress.description,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.priceEgp - b.priceEgp);
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => b.priceEgp - a.priceEgp);
    }
    return list;
  }, [
    searchQuery,
    selectedCategory,
    selectedColor,
    selectedFabric,
    selectedSize,
    maxPrice,
    pureWhiteOnly,
    sortBy,
  ]);

  return (
    <section id="catalog" className="w-full bg-[#FBF5F1] py-14 sm:py-20">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E3CFC6]">
          <div>
            <p className="text-xs font-semibold text-[#B88068] tracking-wide mb-2">
              أتيليه بِيرليه لفساتين الزفاف البيضاء للمحجبات · القاهرة والإسكندرية وجميع المحافظات
            </p>
            <h2 className="font-ruqaa text-3xl sm:text-5xl font-bold text-[#2B1813] leading-tight">
              تشكيلة ٣٠ فستان زفاف أبيض للمحجبات
            </h2>
            <p className="mt-2.5 text-sm sm:text-[15px] text-[#8A6F66] max-w-2xl leading-relaxed">
              جميع الفساتين الـ ٣٠ مصورة على موديلات محجبات بتصاميم وقصّات مختلفة (سندريلا منفوش، دانتيل فرنسي، ساتان ميكادو، تل وورود، سمكة، وكاب)؛ الأسعار بالجنيه المصري شاملة الطرحة والجيبونة والتنظيف الجاف.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setFiltersExpanded((v) => !v)}
              className="h-10 px-4 rounded-xl border border-[#DCC3BA] bg-white text-[#3A2620] text-xs font-semibold flex items-center gap-2 hover:border-[#3A2620] transition-colors cursor-pointer whitespace-nowrap"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{filtersExpanded ? 'إخفاء الفلاتر المتقدمة' : 'إظهار الفلاتر المتقدمة'}</span>
            </button>

            <select
              aria-label="ترتيب الفساتين"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-10 px-3.5 rounded-xl border border-[#DCC3BA] bg-white text-[#3A2620] text-xs font-semibold focus:outline-none focus:border-[#3A2620] cursor-pointer"
            >
              <option value="featured">الأكثر طلباً وتميزاً</option>
              <option value="price_asc">السعر: من الأقل للأعلى</option>
              <option value="price_desc">السعر: من الأعلى للأقل</option>
            </select>
          </div>
        </div>

        {/* Advanced Search & Filter Panel */}
        {filtersExpanded && (
          <div className="py-6 border-b border-[#E3CFC6] space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-4 relative">
                <Search className="w-4 h-4 text-[#8A6F66] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchQueryChange(e.target.value)}
                  placeholder="ابحثي بالاسم، اللون، القماش..."
                  className="w-full h-11 pr-10 pl-4 rounded-xl bg-white border border-[#DCC3BA] text-sm text-[#3A2620] placeholder:text-[#8A6F66] focus:outline-none focus:border-[#3A2620]"
                />
              </div>

              <div className="lg:col-span-8 flex items-center gap-1.5 flex-wrap">
                {CATEGORY_OPTIONS.map((cat) => {
                  const active = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => onCategoryChange(cat.id)}
                      className={`h-9 px-3.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#1E1310] text-[#FBF1EC]'
                          : 'bg-[#F2E1D8]/75 text-[#3A2620] hover:bg-[#F2BDB6]/60'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 pt-2">
              <div className="lg:col-span-4">
                <label className="block text-xs font-bold text-[#3A2620] mb-2">
                  درجة اللون
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {COLOR_OPTIONS.map((col) => {
                    const active = selectedColor === col.id;
                    return (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => setSelectedColor(col.id)}
                        title={col.label}
                        className={`h-8 px-2.5 rounded-lg border text-[11.5px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'border-[#1E1310] bg-[#1E1310] text-[#FBF1EC]'
                            : 'border-[#DCC3BA] bg-white text-[#3A2620] hover:border-[#3A2620]'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: col.hex }}
                        />
                        <span>{col.label.split(' ')[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-3">
                <label className="block text-xs font-bold text-[#3A2620] mb-2">
                  المقاس المتاح
                </label>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setSelectedSize('all')}
                    className={`h-8 px-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                      selectedSize === 'all'
                        ? 'border-[#1E1310] bg-[#1E1310] text-[#FBF1EC]'
                        : 'border-[#DCC3BA] bg-white text-[#3A2620] hover:border-[#3A2620]'
                    }`}
                  >
                    الكل
                  </button>
                  {SIZE_OPTIONS.map((sz) => {
                    const active = selectedSize === sz;
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(active ? 'all' : sz)}
                        className={`h-8 min-w-[38px] px-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'border-[#1E1310] bg-[#1E1310] text-[#FBF1EC]'
                            : 'border-[#DCC3BA] bg-white text-[#3A2620] hover:border-[#3A2620]'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-2">
                <label htmlFor="fabric-filter" className="block text-xs font-bold text-[#3A2620] mb-2">
                  نوع القماش
                </label>
                <select
                  id="fabric-filter"
                  value={selectedFabric}
                  onChange={(e) => setSelectedFabric(e.target.value as 'all' | DressFabric)}
                  className="w-full h-9 px-3 rounded-lg border border-[#DCC3BA] bg-white text-xs font-semibold text-[#3A2620] focus:outline-none focus:border-[#3A2620]"
                >
                  {FABRIC_OPTIONS.map((fab) => (
                    <option key={fab} value={fab}>
                      {fab === 'all' ? 'جميع الأقمشة' : fab}
                    </option>
                  ))}
                </select>
                <label className="mt-2.5 inline-flex items-center gap-2 text-xs text-[#3A2620] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={pureWhiteOnly}
                    onChange={(e) => setPureWhiteOnly(e.target.checked)}
                    className="w-4 h-4 accent-[#1E1310] rounded cursor-pointer"
                  />
                  <span>أبيض ناصع فقط</span>
                </label>
              </div>

              <div className="lg:col-span-3">
                <div className="flex items-center justify-between text-xs font-bold text-[#3A2620] mb-2">
                  <span>الحد الأقصى للإيجار (٣ أيام)</span>
                  <span className="tabular-nums text-[#B88068]">{formatEgp(maxPrice)}</span>
                </div>
                <input
                  type="range"
                  min={2400}
                  max={7500}
                  step={100}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-[#1E1310] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-[#8A6F66] tabular-nums mt-1">
                  <span>٢٬٤٠٠ ج.م</span>
                  <span>٥٬٠٠٠ ج.م</span>
                  <span>٧٬٥٠٠ ج.م</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 text-xs text-[#8A6F66]">
              <div>
                عرض <strong className="text-[#3A2620] tabular-nums">{filteredDresses.length}</strong> من أصل{' '}
                <span className="tabular-nums">{DRESSES.length}</span> فساتين زفاف بيضاء للمحجبات متاحة للإيجار في مصر
              </div>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 text-[#3A2620] font-semibold hover:text-[#B88068] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>إعادة ضبط البحث</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Product Grid */}
        {filteredDresses.length === 0 ? (
          <div className="py-20 text-center space-y-4">
            <p className="font-ruqaa text-3xl text-[#2B1813]">
              لم نجد فستاناً يطابق كل هذه الخيارات حالياً
            </p>
            <p className="text-sm text-[#8A6F66]">
              جرّبي توسيع نطاق السعر أو اختيار لون آخر لاستكشاف باقي تشكيلة أفراح بِيرليه.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="h-11 px-6 rounded-xl bg-[#1E1310] text-[#FBF1EC] text-xs font-semibold hover:bg-[#3A2620] transition-colors cursor-pointer"
            >
              عرض كل فساتين الأفراح ({DRESSES.length})
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-11">
            {filteredDresses.map((dress) => {
              const isBagged = baggedDressIds.has(dress.id);

              return (
                <article key={dress.id} className="group flex flex-col">
                  <button
                    type="button"
                    onClick={() => onSelectDress(dress)}
                    className="relative w-full aspect-[896/1200] rounded-2xl overflow-hidden bg-[#E8D9CB] text-right cursor-pointer transition-transform duration-200 group-hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-[#B88068]"
                    style={{
                      boxShadow: '0 8px 28px rgba(70, 35, 25, 0.06)',
                    }}
                  >
                    <DressThumbnail dress={dress} mode="auto" />

                    <div className="absolute inset-x-3 bottom-3 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                      <span className="px-3.5 py-1.5 rounded-lg bg-[#1E1310]/90 text-[#FBF1EC] text-[11.5px] font-semibold backdrop-blur-xs">
                        معاينة وحجز الموعد
                      </span>
                    </div>
                  </button>

                  <div className="pt-4 flex flex-col flex-1">
                    <div className="flex items-center justify-between gap-2 text-[12px] text-[#8A6F66]">
                      <div className="flex items-center gap-1.5 truncate">
                        <span>{dress.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{dress.colorName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{dress.fabric}</span>
                      </div>
                      {isBagged ? (
                        <span className="text-[#B88068] font-bold shrink-0">في حقيبتكِ</span>
                      ) : dress.isPopular ? (
                        <span className="inline-flex items-center gap-1 text-[#B88068] font-semibold shrink-0">
                          <Sparkles className="w-3 h-3" />
                          الأكثر طلباً
                        </span>
                      ) : null}
                    </div>

                    <div className="mt-1.5 flex items-baseline justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onSelectDress(dress)}
                        className="font-ruqaa text-2xl font-bold text-[#1E1310] hover:text-[#B88068] transition-colors text-right cursor-pointer"
                      >
                        {dress.name}
                      </button>
                      <div className="text-left shrink-0">
                        <span className="text-[15.5px] font-bold text-[#1E1310] tabular-nums">
                          {formatEgp(dress.priceEgp)}
                        </span>
                        <span className="block text-[11px] text-[#8A6F66]">لإيجار ٣ أيام</span>
                      </div>
                    </div>

                    <p className="mt-1 text-[13px] text-[#8A6F66] line-clamp-2 leading-relaxed">
                      {dress.subtitle}
                    </p>

                    <div className="mt-3 pt-3 border-t border-[#E3CFC6]/75 flex items-center justify-between text-[12px]">
                      <span className="text-[#8A6F66] tabular-nums">
                        المقاسات: {dress.sizes.join(' · ')}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectDress(dress)}
                        className="font-bold text-[#3A2620] hover:text-[#B88068] underline underline-offset-4 transition-colors cursor-pointer"
                      >
                        {isBagged ? 'تعديل الحجز' : 'احجزي الآن'}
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

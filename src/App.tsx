import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BagItem,
  DressCategory,
  DressItem,
  DressSize,
  RentalDuration,
  computeRentalPrice,
} from './data/dresses';
import { ExtractedRailDress, prepareModestRailDresses } from './utils/sheetCleanup';
import { BoutiqueRailHandle, BoutiqueRailHero } from './components/BoutiqueRailHero';
import { AdvancedCatalogSection } from './components/AdvancedCatalogSection';
import { DressModal } from './components/DressModal';
import { BagAndCheckoutDrawer } from './components/BagAndCheckoutDrawer';
import { HowItWorksFooter } from './components/HowItWorksFooter';

export default function App() {
  const railRef = useRef<BoutiqueRailHandle>(null);

  const [railReady, setRailReady] = useState(false);
  const [extractedRailDresses, setExtractedRailDresses] = useState<
    Record<string, ExtractedRailDress>
  >({});
  const [activeDress, setActiveDress] = useState<DressItem | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [bagItems, setBagItems] = useState<BagItem[]>([]);

  // Shared search & category state between the hero quick bar and the advanced catalog
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | DressCategory>('all');

  // Chroma-key extract all 10 modest long-sleeve white wedding dresses on rose-gold wire hangers
  useEffect(() => {
    let cleanupRevoke: (() => void) | undefined;
    let active = true;

    prepareModestRailDresses().then(({ dresses, revoke }) => {
      cleanupRevoke = revoke;
      if (active) {
        setExtractedRailDresses(dresses);
        setRailReady(true);
      }
    });

    return () => {
      active = false;
      cleanupRevoke?.();
    };
  }, []);

  // Toggle body.dim blur when either product modal or bag drawer is open
  useEffect(() => {
    const isDim = Boolean(activeDress) || bagOpen;
    document.body.classList.toggle('dim', isDim);
    return () => {
      document.body.classList.remove('dim');
    };
  }, [activeDress, bagOpen]);

  // Set of rail indices currently in bag (removed from the hanging rail)
  const baggedRailIndices = useMemo(() => {
    const set = new Set<number>();
    bagItems.forEach((item) => {
      if (item.dress.railIndex !== undefined) {
        set.add(item.dress.railIndex);
      }
    });
    return set;
  }, [bagItems]);

  const baggedDressIds = useMemo(() => {
    return new Set(bagItems.map((i) => i.dress.id));
  }, [bagItems]);

  const handleOpenDress = useCallback((dress: DressItem) => {
    setBagOpen(false);
    setActiveDress(dress);
  }, []);

  const handleOpenBag = useCallback(() => {
    setActiveDress(null);
    setBagOpen(true);
  }, []);

  const handleAddToBag = useCallback(
    (payload: {
      dress: DressItem;
      size: DressSize;
      eventDate: string;
      duration: RentalDuration;
      deliveryMode: 'delivery' | 'zamalek' | 'tagamoa';
    }) => {
      const rentalPriceEgp = computeRentalPrice(payload.dress.priceEgp, payload.duration);
      const newBagItem: BagItem = {
        bagItemId: `${payload.dress.id}-${Date.now()}`,
        dress: payload.dress,
        size: payload.size,
        eventDate: payload.eventDate,
        duration: payload.duration,
        deliveryMode: payload.deliveryMode,
        rentalPriceEgp,
        depositEgp: payload.dress.depositEgp,
      };

      // Close product modal first so the blur and scrim fade out
      setActiveDress(null);

      // If this dress is on the interactive rail AND not already bagged, play the signature fly-into-bag animation!
      if (
        payload.dress.railIndex !== undefined &&
        !baggedRailIndices.has(payload.dress.railIndex) &&
        railRef.current
      ) {
        // Scroll smoothly to top if user opened a rail dress from the catalog below so they see it fly into the bag!
        if (window.scrollY > 180) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        railRef.current.flyDressToBag(payload.dress.railIndex, () => {
          setBagItems((prev) => {
            const filtered = prev.filter((item) => item.dress.id !== payload.dress.id);
            return [...filtered, newBagItem];
          });
        });
      } else {
        // Editorial catalog dress (or updating an existing bagged dress)
        setBagItems((prev) => {
          const filtered = prev.filter((item) => item.dress.id !== payload.dress.id);
          return [...filtered, newBagItem];
        });
        railRef.current?.showToast(`تمت إضافة «${payload.dress.name}» إلى حقيبتكِ.`);
      }
    },
    [baggedRailIndices]
  );

  const handleRemoveBagItem = useCallback((bagItemId: string) => {
    setBagItems((prev) => prev.filter((item) => item.bagItemId !== bagItemId));
  }, []);

  const handleClearBagAfterOrder = useCallback(() => {
    setBagItems([]);
  }, []);

  const scrollToCatalog = useCallback(() => {
    const el = document.getElementById('catalog');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#F2E1D8] text-[#3A2620]">
      {/* ================= TOP NAVIGATION BAR (3-Zone Contract, RTL) ================= */}
      <header className="dim-target fixed top-0 inset-x-0 z-40 bg-[#F2E1D8]/82 backdrop-blur-md border-b border-[#E3CFC6]/70">
        <div className="max-w-[1360px] mx-auto h-14 sm:h-16 px-4 sm:px-8 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark in Authentic Ruq'ah */}
          <a
            href="#boutique-rail"
            className="font-ruqaa text-[28px] sm:text-[34px] font-bold text-[#B88068] leading-none whitespace-nowrap shrink-0 hover:text-[#2B1813] transition-colors"
          >
            بِيرليه
          </a>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#3A2620]">
            <a
              href="#boutique-rail"
              className="hover:text-[#B88068] transition-colors whitespace-nowrap shrink-0"
            >
              الحامل التفاعلي
            </a>
            <a
              href="#catalog"
              className="hover:text-[#B88068] transition-colors whitespace-nowrap shrink-0"
            >
              تشكيلة الفساتين
            </a>
            <a
              href="#how-it-works"
              className="hover:text-[#B88068] transition-colors whitespace-nowrap shrink-0"
            >
              طريقة التأجير
            </a>
            <a
              href="#branches"
              className="hover:text-[#B88068] transition-colors whitespace-nowrap shrink-0"
            >
              فروعنا بمصر
            </a>
          </nav>

          {/* Zone 3: Single Primary Action (Bag Pill with Pink Count Badge) */}
          <button
            type="button"
            onClick={handleOpenBag}
            className="h-[38px] sm:h-[42px] pl-2 pr-4 sm:pr-5 rounded-full bg-[#3A2620] text-[#FBF1EC] text-xs sm:text-[13.5px] font-semibold flex items-center gap-2.5 sm:gap-3.5 hover:bg-[#1E1310] transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
          >
            <span>حقيبتكِ</span>
            <span className="w-[25px] h-[25px] sm:w-[27px] sm:h-[27px] rounded-full bg-[#F8D3CF] text-[#3A2620] text-xs font-bold flex items-center justify-center tabular-nums">
              {bagItems.length}
            </span>
          </button>
        </div>
      </header>

      {/* ================= MAIN CONTENT (DIM TARGET) ================= */}
      <main className="dim-target">
        {/* 1. Interactive PERLÉ Blush Boutique Rail Hero + Quick Search Strip */}
        <BoutiqueRailHero
          ref={railRef}
          railReady={railReady}
          extractedRailDresses={extractedRailDresses}
          bagCount={bagItems.length}
          baggedRailIndices={baggedRailIndices}
          onSelectDress={handleOpenDress}
          onOpenBag={handleOpenBag}
          quickSearch={searchQuery}
          onQuickSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onQuickCategorySelect={setSelectedCategory}
          onJumpToCatalog={scrollToCatalog}
        />

        {/* 2. Advanced Search & 18-Dress Egyptian Rental Catalog */}
        <AdvancedCatalogSection
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          baggedDressIds={baggedDressIds}
          onSelectDress={handleOpenDress}
        />

        {/* 3. How Egyptian Rental Works, Branches & Footer */}
        <HowItWorksFooter />
      </main>

      {/* ================= PRODUCT MODAL ================= */}
      <DressModal
        dress={activeDress}
        onClose={() => setActiveDress(null)}
        onAddToBag={handleAddToBag}
      />

      {/* ================= BAG & EGYPTIAN CHECKOUT DRAWER ================= */}
      <BagAndCheckoutDrawer
        open={bagOpen}
        items={bagItems}
        onClose={() => setBagOpen(false)}
        onRemoveItem={handleRemoveBagItem}
        onClearBagAfterOrder={handleClearBagAfterOrder}
      />
    </div>
  );
}

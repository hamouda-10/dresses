import { useCallback, useEffect, useRef, useState } from 'react';
import { DRESS_CATALOG, preloadSheet } from './data/dresses';
import { GoldRailHero, QuickViewLaunch } from './components/GoldRailHero';
import { QuickViewModal, NewCartPayload } from './components/QuickViewModal';
import { CatalogSection } from './components/CatalogSection';
import { EgyptianExperienceSection } from './components/EgyptianExperienceSection';
import { CartCheckoutDrawer, CartItem } from './components/CartCheckoutDrawer';

function initialEventDate(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().split('T')[0];
}

const INITIAL_CART: CartItem[] = [
  {
    uid: 'seed-1',
    dress: DRESS_CATALOG[2], // فستان شامبانيا حرير للخطوبة
    size: 'M',
    durationDays: 3,
    eventDate: initialEventDate(12),
    quantity: 1,
  },
  {
    uid: 'seed-2',
    dress: DRESS_CATALOG[1], // فستان الستان الملكي العنابي
    size: 'S',
    durationDays: 3,
    eventDate: initialEventDate(18),
    quantity: 1,
  },
];

export default function App() {
  const [cartItems, setCartItems] = useState<CartItem[]>(INITIAL_CART);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [qvLaunch, setQvLaunch] = useState<QuickViewLaunch | null>(null);
  const [bagPulseKey, setBagPulseKey] = useState(0);
  const [reappearRailIndex, setReappearRailIndex] = useState<{
    index: number;
    key: number;
  } | null>(null);
  const [fittingDressPrefill, setFittingDressPrefill] = useState<string | undefined>(undefined);
  const [sheetsFailed, setSheetsFailed] = useState(false);

  const bagButtonRef = useRef<HTMLButtonElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Preload sheets early and detect if external sprite sheet images fail offline
  useEffect(() => {
    Promise.all([preloadSheet('side'), preloadSheet('front'), preloadSheet('back')]).then(
      ([sideOk, frontOk]) => {
        if (!sideOk && !frontOk) {
          setSheetsFailed(true);
        }
      }
    );
  }, []);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleOpenQuickView = useCallback((launch: QuickViewLaunch) => {
    setQvLaunch(launch);
  }, []);

  const handleCloseQuickView = useCallback(() => {
    setQvLaunch(null);
  }, []);

  const handleAddComplete = useCallback(
    (payload: NewCartPayload, railIndex: number | null) => {
      setCartItems((prev) => {
        const existingIdx = prev.findIndex(
          (item) =>
            item.dress.id === payload.dress.id &&
            item.size === payload.size &&
            item.durationDays === payload.durationDays &&
            item.eventDate === payload.eventDate
        );
        if (existingIdx >= 0) {
          const updated = [...prev];
          updated[existingIdx] = {
            ...updated[existingIdx],
            quantity: updated[existingIdx].quantity + 1,
            isNew: true,
          };
          return updated;
        }
        return [
          {
            uid: `${payload.dress.id}-${Date.now()}`,
            dress: payload.dress,
            size: payload.size,
            durationDays: payload.durationDays,
            eventDate: payload.eventDate,
            quantity: 1,
            isNew: true,
          },
          ...prev,
        ];
      });

      // Pop badge & bounce bag icon — keep cart drawer closed until bag is clicked
      setBagPulseKey((k) => k + 1);

      if (railIndex !== null) {
        setReappearRailIndex({ index: railIndex, key: Date.now() });
      }
    },
    []
  );

  const handleUpdateQty = useCallback((uid: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((it) => (it.uid === uid ? { ...it, quantity: it.quantity + delta, isNew: false } : it))
        .filter((it) => it.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((uid: string) => {
    setCartItems((prev) => prev.filter((it) => it.uid !== uid));
  }, []);

  const handleClearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const handleFocusSearch = useCallback(() => {
    const el = document.getElementById('catalog');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
    window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 450);
  }, []);

  const handleOpenFitting = useCallback((dressName?: string) => {
    if (dressName) setFittingDressPrefill(dressName);
    const el = document.getElementById('ateliers');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1A1716]">
      {/* Page wrapper — gracefully keeps layout crisp when drawer opens */}
      <main>
        {/* First Screen: Lush 24-Dress Curved Brushed-Gold Rail Hero */}
        <GoldRailHero
          cartCount={cartCount}
          bagPulseKey={bagPulseKey}
          bagButtonRef={bagButtonRef}
          hiddenRailIndex={qvLaunch?.railIndex ?? null}
          reappearRailIndex={reappearRailIndex}
          onOpenQuickView={handleOpenQuickView}
          onOpenCart={() => setDrawerOpen(true)}
          onOpenFitting={handleOpenFitting}
          onFocusSearch={handleFocusSearch}
          drawerOpen={drawerOpen}
          qvOpen={qvLaunch !== null}
          sheetsFailed={sheetsFailed}
        />

        {/* Full Egyptian Dress Rental Catalog (20 Distinct Models across 7 Categories) */}
        <CatalogSection
          searchInputRef={searchInputRef}
          sheetsFailed={sheetsFailed}
          onOpenQuickView={handleOpenQuickView}
        />

        {/* 4-Step Rental Guide, Egyptian Ateliers & Free Fitting Booking + Footer */}
        <EgyptianExperienceSection prefillDressName={fittingDressPrefill} />
      </main>

      {/* Full-Screen Studio Quick-View Modal */}
      <QuickViewModal
        launch={qvLaunch}
        bagButtonRef={bagButtonRef}
        sheetsFailed={sheetsFailed}
        onClose={handleCloseQuickView}
        onAddComplete={handleAddComplete}
        onBookFitting={handleOpenFitting}
      />

      {/* Slide-In Cart & Complete Egyptian Payment Checkout Drawer */}
      <CartCheckoutDrawer
        open={drawerOpen}
        items={cartItems}
        sheetsFailed={sheetsFailed}
        onClose={() => setDrawerOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />
    </div>
  );
}

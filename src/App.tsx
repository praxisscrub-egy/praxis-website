import {useEffect, useRef, useState} from 'react';
import {Eye} from 'lucide-react';
import {CartDrawer} from './components/CartDrawer';
import {ColorsSection} from './components/ColorsSection';
import {Header} from './components/Header';
import {OrderForm} from './components/OrderForm';
import {ProductGallery} from './components/ProductGallery';
import {ReviewsSection} from './components/ReviewsSection';
import {SizeGuideModal} from './components/SizeGuideModal';
import {
  CART_STORAGE_KEY,
  SCRUB_COLORS,
  STORE_CONFIG,
  STORE_FEATURES,
  VISIT_SESSION_KEY,
  type CartItem,
  type ScrubColorId,
  type ScrubSize,
} from './data/store';

function loadInitialCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        item &&
        typeof item === 'object' &&
        (item.colorId === 'burgundy' || item.colorId === 'navy' || item.colorId === 'black') &&
        (item.size === 'XL' || item.size === 'XXL' || item.size === 'XXXL') &&
        typeof item.quantity === 'number' &&
        item.quantity >= 1
    );
  } catch {
    return [];
  }
}

export default function App() {
  const [selectedColorId, setSelectedColorId] = useState<ScrubColorId>('burgundy');
  const [selectedSize, setSelectedSize] = useState<ScrubSize>('XL');
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>(loadInitialCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isReviewsOpen, setIsReviewsOpen] = useState(false);
  const [visitCount, setVisitCount] = useState<number | null>(null);
  const visitTrackedRef = useRef(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  useEffect(() => {
    if (visitTrackedRef.current) return;
    visitTrackedRef.current = true;
    let cancelled = false;

    (async () => {
      try {
        let alreadyCounted = false;
        try {
          alreadyCounted = window.sessionStorage.getItem(VISIT_SESSION_KEY) === '1';
        } catch {
          alreadyCounted = false;
        }

        const response = alreadyCounted
          ? await fetch('/api/visits', {cache: 'no-store'})
          : await fetch('/api/visits/track', {method: 'POST', cache: 'no-store'});

        if (!response.ok) return;
        const data = await response.json();
        if (!cancelled && data.ok && typeof data.count === 'number') {
          setVisitCount(data.count);
          if (!alreadyCounted) {
            try {
              window.sessionStorage.setItem(VISIT_SESSION_KEY, '1');
            } catch {
              // Ignore storage errors
            }
          }
        }
      } catch {
        // Ignore visit tracking failures silently
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleAddToCart = (colorId: ScrubColorId, size: ScrubSize, quantity: number) => {
    const color = SCRUB_COLORS.find((entry) => entry.id === colorId);
    if (!color?.inStock) return;
    const maxQty = color.maxQuantity ?? 20;

    setCartItems((prev) => {
      const idx = prev.findIndex((item) => item.colorId === colorId && item.size === size);
      if (idx === -1) {
        return [...prev, {colorId, size, quantity: Math.min(quantity, maxQty)}];
      }
      const next = [...prev];
      const existing = next[idx];
      next[idx] = {...existing, quantity: Math.min(existing.quantity + quantity, maxQty)};
      return next;
    });
  };

  const handleUpdateQuantity = (colorId: ScrubColorId, size: ScrubSize, quantity: number) => {
    const maxQty = SCRUB_COLORS.find((entry) => entry.id === colorId)?.maxQuantity ?? 20;
    const clamped = Math.max(1, Math.min(quantity, maxQty));
    setCartItems((prev) =>
      prev.map((item) =>
        item.colorId === colorId && item.size === size ? {...item, quantity: clamped} : item
      )
    );
  };

  const handleRemoveCartItem = (colorId: ScrubColorId, size: ScrubSize) => {
    setCartItems((prev) =>
      prev.filter((item) => item.colorId !== colorId || item.size !== size)
    );
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const scrollToOrder = () => {
    const el = document.getElementById('order-section');
    if (el) el.scrollIntoView({behavior: 'smooth', block: 'start'});
  };

  const openAndScrollToReviews = () => {
    setIsReviewsOpen(true);
    window.setTimeout(() => {
      const el = document.getElementById('reviews-section');
      if (el) el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }, 50);
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#111318]">
      <Header
        onOrderClick={scrollToOrder}
        onReviewsClick={openAndScrollToReviews}
        visitCount={visitCount}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="flex-1">
        <section className="relative bg-[#07080A] text-white overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-10 py-6 sm:py-8 lg:py-0">
              <div className="lg:col-span-6 lg:order-2 flex justify-center lg:justify-end">
                <div className="relative w-full max-w-[460px] lg:max-w-[540px] aspect-square overflow-hidden">
                  <img
                    src={STORE_CONFIG.logoBackgroundUrl}
                    alt="شعار PRAXIS المطرز على طقم اسكرب طبي أسود بخامة فاخرة"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                  <div
                    aria-hidden="true"
                    className="hidden lg:block absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#07080A] to-transparent"
                  />
                  <div
                    aria-hidden="true"
                    className="hidden lg:block absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#07080A] to-transparent"
                  />
                </div>
              </div>

              <div className="lg:col-span-6 lg:order-1 pb-4 lg:py-16 flex flex-col items-start gap-4">
                <p
                  dir="ltr"
                  className="font-display text-2xl sm:text-3xl font-extrabold tracking-[0.26em] text-white"
                >
                  {STORE_CONFIG.brandName}
                </p>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-[1.2] text-white text-balance">
                  ملابس سكراب طبية بخامة فاخرة وقصة مريحة
                </h1>
                <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-lg">
                  سكراب طبي للرجال والنساء مصمم للأطباء والتمريض وطلاب الكليات الطبية، بألوان برجاندي وكحلي وأسود ومقاسات XL وXXL وXXXL مع توصيل لجميع محافظات مصر والدفع عند الاستلام.
                </p>
                <div className="pt-1 flex flex-wrap items-baseline gap-3 tabular-nums">
                  <span className="font-display text-3xl sm:text-[34px] font-extrabold text-white">
                    {STORE_CONFIG.salePrice} {STORE_CONFIG.currency}
                  </span>
                  <span className="text-lg text-white/55 line-through decoration-[#EF4444] decoration-2">
                    {STORE_CONFIG.originalPrice} {STORE_CONFIG.currency}
                  </span>
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={scrollToOrder}
                    className="min-h-[48px] px-7 py-3 text-sm sm:text-base font-bold text-[#07080A] bg-white hover:bg-[#E9E9E6] transition-colors rounded-md cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#07080A]"
                  >
                    اطلب الآن
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="order-section"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-10 pb-14 sm:pt-14 sm:pb-20 scroll-mt-16"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6">
              <ProductGallery
                selectedColorId={selectedColorId}
                onSelectColor={setSelectedColorId}
              />
            </div>
            <div className="lg:col-span-6">
              <OrderForm
                selectedColorId={selectedColorId}
                onSelectColor={setSelectedColorId}
                selectedSize={selectedSize}
                onSelectSize={setSelectedSize}
                onOpenSizeGuide={() => setIsSizeGuideOpen(true)}
                cartItems={cartItems}
                onAddToCart={handleAddToCart}
                onRemoveCartItem={handleRemoveCartItem}
                onClearCart={handleClearCart}
                onOpenCart={() => setIsCartOpen(true)}
              />
            </div>
          </div>
        </section>

        <ColorsSection
          selectedColorId={selectedColorId}
          onChooseColor={(colorId) => {
            if (SCRUB_COLORS.find((entry) => entry.id === colorId)?.inStock) {
              setSelectedColorId(colorId);
              scrollToOrder();
            }
          }}
        />

        <section
          id="details-section"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 border-t border-[#E4E6E8]"
        >
          <div className="mb-8 sm:mb-10 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111318] text-balance">
              سكراب Praxis — مصمم لراحة اليوم الطويل
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-[#5A606B] leading-relaxed">
              اكتشف مجموعة Praxis Scrubs من ملابس السكراب الطبية للرجال والنساء، بأقمشة عالية الجودة تجمع بين الراحة والأناقة للأطباء وأطقم التمريض وطلاب الطب والصيدلة في المحاضرات والتدريب الإكلينيكي، مع شحن لكل محافظات مصر والدفع عند الاستلام.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
            {STORE_FEATURES.map((feature) => (
              <article
                key={feature.number}
                className="pt-5 border-t border-[#D7DBE0] flex flex-col gap-2"
              >
                <span className="font-display text-sm font-bold text-[#5B1829] tabular-nums">
                  {feature.number}.
                </span>
                <h3 className="font-display text-lg font-bold text-[#111318]">{feature.title}</h3>
                <p className="text-sm text-[#5A606B] leading-relaxed">{feature.description}</p>
              </article>
            ))}
          </div>
        </section>

        <ReviewsSection
          isOpen={isReviewsOpen}
          onToggleOpen={() => setIsReviewsOpen((prev) => !prev)}
        />
      </main>

      <footer className="border-t border-[#E4E6E8] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-[#5A606B]">
            <span
              dir="ltr"
              className="font-display font-extrabold tracking-[0.16em] text-[#111318]"
            >
              {STORE_CONFIG.brandName}
            </span>
            <span aria-hidden="true">·</span>
            <span>اسكربات طبية بالألوان برجاندي وكحلي وأسود</span>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-4 text-[#5A606B]">
            <button
              type="button"
              onClick={openAndScrollToReviews}
              className="font-semibold text-[#5B1829] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              الكومنتات والتقييمات
            </button>
            {visitCount !== null && (
              <div
                title="عدد زيارات الموقع"
                aria-label={`عدد زيارات الموقع: ${visitCount}`}
                className="flex items-center gap-1.5 font-semibold text-[#111318] tabular-nums whitespace-nowrap"
              >
                <Eye className="w-4 h-4 text-[#5B1829] shrink-0" aria-hidden="true" />
                <span dir="ltr">{visitCount.toLocaleString('en-US')}</span>
                <span className="font-normal text-[#5A606B]">زيارة</span>
              </div>
            )}
            <span className="whitespace-nowrap">إشعار فوري للطلب · التوصيل لجميع المحافظات</span>
          </div>
        </div>
      </footer>

      <SizeGuideModal
        isOpen={isSizeGuideOpen}
        selectedSize={selectedSize}
        onSelectSize={setSelectedSize}
        onClose={() => setIsSizeGuideOpen(false)}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        onCheckout={() => {
          setIsCartOpen(false);
          scrollToOrder();
        }}
        onBrowseColors={() => {
          setIsCartOpen(false);
          const el = document.getElementById('colors-section');
          if (el) el.scrollIntoView({behavior: 'smooth', block: 'start'});
        }}
      />
    </div>
  );
}

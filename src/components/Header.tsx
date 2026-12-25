import {Eye, ShoppingBag} from 'lucide-react';
import {STORE_CONFIG} from '../data/store';

interface HeaderProps {
  onOrderClick: () => void;
  onReviewsClick: () => void;
  visitCount: number | null;
  cartCount: number;
  onOpenCart: () => void;
}

export function Header({
  onOrderClick,
  onReviewsClick,
  visitCount,
  cartCount,
  onOpenCart,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-[#E4E6E8]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-2 sm:gap-8">
        <a
          href="#top"
          dir="ltr"
          className="font-display text-base sm:text-xl font-extrabold tracking-[0.14em] sm:tracking-[0.2em] text-[#111318] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B1829] rounded"
        >
          {STORE_CONFIG.brandName}
        </a>

        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5A606B]"
        >
          <a
            href="#order-section"
            className="hover:text-[#111318] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#111318]"
          >
            اطلب الآن
          </a>
          <a
            href="#colors-section"
            className="hover:text-[#111318] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#111318]"
          >
            الألوان المتاحة
          </a>
          <a
            href="#details-section"
            className="hover:text-[#111318] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#111318]"
          >
            مواصفات الخامة
          </a>
          <button
            type="button"
            onClick={onReviewsClick}
            className="hover:text-[#111318] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#111318] cursor-pointer"
          >
            التقييمات
          </button>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-3.5 shrink-0">
          {visitCount !== null && (
            <div
              title="عدد زيارات الموقع"
              aria-label={`عدد زيارات الموقع: ${visitCount}`}
              className="flex items-center gap-1 sm:gap-1.5 text-xs sm:text-sm font-semibold text-[#5A606B] tabular-nums whitespace-nowrap select-none"
            >
              <Eye className="w-4 h-4 text-[#5B1829] shrink-0" aria-hidden="true" />
              <span dir="ltr">{visitCount.toLocaleString('en-US')}</span>
            </div>
          )}

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={cartCount > 0 ? `فتح سلة المنتجات (${cartCount})` : 'فتح سلة المنتجات'}
            title="سلة المنتجات"
            className="relative min-h-[38px] sm:min-h-[40px] px-2 sm:px-3 inline-flex items-center gap-1.5 rounded-md border border-[#E4E6E8] bg-white hover:border-[#111318] text-[#111318] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B1829]"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            {cartCount > 0 && (
              <span
                className="text-xs font-extrabold text-[#5B1829] tabular-nums leading-none"
                dir="ltr"
              >
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOrderClick}
            className="px-3 sm:px-5 py-2 min-h-[38px] sm:min-h-[40px] text-xs sm:text-sm font-semibold text-white bg-[#111318] hover:bg-[#5B1829] transition-colors rounded-md whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B1829] focus-visible:ring-offset-2"
          >
            تأكيد أوردر
          </button>
        </div>
      </div>
    </header>
  );
}

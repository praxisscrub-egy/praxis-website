import {useEffect} from 'react';
import {ArrowLeft, Minus, Plus, ShoppingBag, Trash2, X} from 'lucide-react';
import {
  SCRUB_COLORS,
  STORE_CONFIG,
  cartItemKey,
  type CartItem,
  type ScrubColorId,
  type ScrubSize,
} from '../data/store';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (colorId: ScrubColorId, size: ScrubSize, quantity: number) => void;
  onRemoveItem: (colorId: ScrubColorId, size: ScrubSize) => void;
  onClearCart: () => void;
  onCheckout: () => void;
  onBrowseColors: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCheckout,
  onBrowseColors,
}: CartDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
  const originalSubtotal = totalUnits * STORE_CONFIG.originalPrice;
  const saleSubtotal = totalUnits * STORE_CONFIG.salePrice;
  const totalSavings = originalSubtotal - saleSubtotal;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      <button
        type="button"
        aria-label="إغلاق السلة"
        onClick={onClose}
        className="fixed inset-0 bg-[#07080A]/55 backdrop-blur-[2px] cursor-pointer"
      />

      <aside className="relative z-10 w-full max-w-[440px] h-full bg-white shadow-2xl border-r border-[#E4E6E8] flex flex-col">
        <div className="px-6 py-5 border-b border-[#E4E6E8] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <ShoppingBag className="w-5 h-5 text-[#5B1829] shrink-0" aria-hidden="true" />
            <div className="flex items-baseline gap-2.5 min-w-0">
              <h2
                id="cart-drawer-title"
                className="font-display text-lg sm:text-xl font-bold text-[#111318] whitespace-nowrap"
              >
                سلة المنتجات
              </h2>
              {totalUnits > 0 && (
                <span className="text-xs font-medium text-[#5A606B] tabular-nums whitespace-nowrap">
                  · {totalUnits} {totalUnits === 1 ? 'طقم' : totalUnits === 2 ? 'طقمان' : 'أطقم'}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق سلة المنتجات"
            className="w-10 h-10 inline-flex items-center justify-center rounded-md text-[#5A606B] hover:text-[#111318] hover:bg-[#F7F7F5] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B1829]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center gap-3 py-12">
              <div className="w-14 h-14 rounded-full bg-[#F7F7F5] border border-[#E4E6E8] flex items-center justify-center text-[#7A808B]">
                <ShoppingBag className="w-6 h-6" strokeWidth={1.6} />
              </div>
              <h3 className="font-display text-lg font-bold text-[#111318]">سلتك فارغة حالياً</h3>
              <p className="text-sm text-[#5A606B] max-w-xs leading-relaxed">
                اختر اللون والمقاس المناسب لك وأضفه إلى السلة لمراجعة طلبك بسهولة قبل التأكيد.
              </p>
              <button
                type="button"
                onClick={onBrowseColors}
                className="mt-2 min-h-[44px] px-6 py-2.5 text-sm font-bold text-white bg-[#111318] hover:bg-[#5B1829] transition-colors rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B1829]"
              >
                تصفح الألوان المتاحة
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#E4E6E8]" aria-label="المنتجات داخل السلة">
              {items.map((item) => {
                const color =
                  SCRUB_COLORS.find((entry) => entry.id === item.colorId) ?? SCRUB_COLORS[0];
                const maxQty = color.maxQuantity ?? 20;
                const lineSale = item.quantity * STORE_CONFIG.salePrice;
                const lineOriginal = item.quantity * STORE_CONFIG.originalPrice;

                return (
                  <li key={cartItemKey(item.colorId, item.size)} className="py-5 first:pt-0 last:pb-0 flex gap-4">
                    <div className="w-20 h-20 rounded-md overflow-hidden bg-[#E9E9E6] border border-[#E4E6E8] shrink-0">
                      <img
                        src={color.image}
                        alt={color.imageAlt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-display text-sm font-bold text-[#111318] truncate">
                            {STORE_CONFIG.productTitle}
                          </h3>
                          <p className="mt-0.5 text-xs text-[#5A606B] flex flex-wrap items-center gap-1.5">
                            <span
                              aria-hidden="true"
                              className="w-2.5 h-2.5 rounded-full ring-1 ring-black/15 shrink-0"
                              style={{backgroundColor: color.hex}}
                            />
                            <span>{color.nameAr}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-[#111318] tabular-nums">
                              {item.size}
                            </span>
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.colorId, item.size)}
                          aria-label={`حذف ${color.nameAr} مقاس ${item.size} من السلة`}
                          title="حذف من السلة"
                          className="p-1.5 -m-1.5 text-[#7A808B] hover:text-[#B91C1C] transition-colors rounded cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B1829]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <div className="inline-flex items-center border border-[#D7DBE0] rounded-md bg-white overflow-hidden">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(
                                item.colorId,
                                item.size,
                                Math.max(1, item.quantity - 1)
                              )
                            }
                            disabled={item.quantity <= 1}
                            aria-label="تقليل الكمية"
                            className="w-8 h-8 inline-flex items-center justify-center text-[#111318] hover:bg-[#F7F7F5] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-bold tabular-nums text-[#111318]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(
                                item.colorId,
                                item.size,
                                Math.min(maxQty, item.quantity + 1)
                              )
                            }
                            disabled={item.quantity >= maxQty}
                            aria-label="زيادة الكمية"
                            className="w-8 h-8 inline-flex items-center justify-center text-[#111318] hover:bg-[#F7F7F5] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-baseline gap-2 tabular-nums">
                          <span className="text-xs text-[#7A808B] line-through">
                            {lineOriginal}
                          </span>
                          <span className="font-display text-sm font-extrabold text-[#111318]">
                            {lineSale} {STORE_CONFIG.currency}
                          </span>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-[#E4E6E8] bg-[#FBFBFB] flex flex-col gap-4">
            <dl className="flex flex-col gap-2 text-sm">
              <div className="flex items-center justify-between gap-4 text-[#5A606B]">
                <dt>المجموع قبل الخصم</dt>
                <dd className="tabular-nums line-through">
                  {originalSubtotal} {STORE_CONFIG.currency}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 text-[#5B1829]">
                <dt>إجمالي الخصم</dt>
                <dd className="font-semibold tabular-nums">
                  − {totalSavings} {STORE_CONFIG.currency}
                </dd>
              </div>
              <div className="pt-2.5 mt-1 border-t border-[#E4E6E8] flex items-center justify-between gap-4">
                <dt className="font-bold text-[#111318]">الإجمالي المطلوب</dt>
                <dd className="font-display text-xl font-extrabold text-[#111318] tabular-nums">
                  {saleSubtotal} {STORE_CONFIG.currency}
                </dd>
              </div>
            </dl>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onCheckout}
                className="w-full min-h-[48px] px-5 py-3 inline-flex items-center justify-center gap-2 text-sm sm:text-base font-bold text-white bg-[#111318] hover:bg-[#5B1829] transition-colors rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B1829] focus-visible:ring-offset-2"
              >
                <span>إتمام الطلب</span>
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </button>

              <div className="flex items-center justify-between gap-4 text-xs">
                <span className="text-[#5A606B]">الدفع عند الاستلام</span>
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-[#5A606B] hover:text-[#B91C1C] underline underline-offset-4 cursor-pointer transition-colors"
                >
                  إفراغ السلة
                </button>
              </div>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

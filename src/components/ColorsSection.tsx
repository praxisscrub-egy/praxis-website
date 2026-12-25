import {useState} from 'react';
import {Shirt} from 'lucide-react';
import {SCRUB_COLORS, STORE_CONFIG, type ScrubColorId} from '../data/store';

interface ColorsSectionProps {
  selectedColorId: ScrubColorId;
  onChooseColor: (colorId: ScrubColorId) => void;
}

export function ColorsSection({selectedColorId, onChooseColor}: ColorsSectionProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section
      id="colors-section"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 border-t border-[#E4E6E8]"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111318] text-balance">
            الألوان المتاحة
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-[#5A606B]">
            نفس الخامة والقصة بثلاث درجات عملية — اختر اللون للانتقال مباشرة لتأكيد طلبك.
          </p>
        </div>
        <div className="text-xs sm:text-sm text-[#5A606B] whitespace-nowrap">
          المقاسات: XL · XXL · XXXL
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 lg:gap-8">
        {SCRUB_COLORS.map((color) => {
          const isSelected = color.id === selectedColorId && color.inStock;
          const outOfStock = !color.inStock;
          const lastOne = color.inStock && color.maxQuantity === 1;
          const failed = Boolean(failedImages[color.image]);

          return (
            <button
              key={color.id}
              type="button"
              disabled={outOfStock}
              aria-disabled={outOfStock}
              onClick={() => {
                if (!outOfStock) {
                  onChooseColor(color.id);
                }
              }}
              className={`group text-right flex flex-col bg-white/95 backdrop-blur-[2px] border border-[#E4E6E8] rounded-lg overflow-hidden transition-transform duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B1829] ${
                outOfStock
                  ? 'opacity-80 cursor-not-allowed'
                  : 'hover:-translate-y-0.5 hover:shadow-md cursor-pointer'
              }`}
            >
              <div className="relative w-full aspect-square bg-[#E9E9E6] overflow-hidden">
                {failed ? (
                  <div
                    className="w-full h-full flex items-center justify-center"
                    style={{backgroundColor: `${color.hex}20`}}
                  >
                    <Shirt className="w-10 h-10 text-[#5A606B]" />
                  </div>
                ) : (
                  <img
                    src={color.image}
                    alt={color.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({
                        ...prev,
                        [color.id]: true,
                      }))
                    }
                    className={`w-full h-full object-cover object-center transition-transform duration-300 ${
                      outOfStock ? 'grayscale-[55%] opacity-60' : 'group-hover:scale-[1.02]'
                    }`}
                  />
                )}

                {outOfStock && (
                  <>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 flex items-center justify-center"
                    >
                      <span className="w-[140%] h-[2px] -rotate-45 bg-[#B91C1C]/75" />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 bg-[#111318]/80 px-4 py-2 text-center">
                      <span className="text-xs sm:text-sm font-bold text-white">
                        غير متوفر حالياً
                      </span>
                    </div>
                  </>
                )}

                {lastOne && (
                  <div className="absolute inset-x-0 bottom-0 bg-[#5B1829]/90 px-4 py-2 text-center">
                    <span className="text-xs sm:text-sm font-bold text-white">
                      متبقي قطعة واحدة فقط
                    </span>
                  </div>
                )}
              </div>

              <div className="p-5 flex flex-col flex-1 justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3
                      className={`font-display text-lg font-bold ${
                        outOfStock
                          ? 'text-[#7A808B] line-through decoration-[#B91C1C] decoration-2'
                          : 'text-[#111318]'
                      }`}
                    >
                      {color.nameAr}
                    </h3>
                    <span
                      aria-hidden="true"
                      className={`w-4 h-4 rounded-full ring-1 ring-black/15 shrink-0 ${
                        outOfStock ? 'opacity-40' : ''
                      }`}
                      style={{backgroundColor: color.hex}}
                    />
                  </div>
                  <p className="mt-1 text-xs sm:text-sm text-[#5A606B] leading-relaxed">
                    {color.note}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E4E6E8] flex items-center justify-between gap-3 text-sm tabular-nums">
                  <div className="flex items-baseline gap-2">
                    <span className={`font-bold ${outOfStock ? 'text-[#7A808B]' : 'text-[#111318]'}`}>
                      {STORE_CONFIG.salePrice} {STORE_CONFIG.currency}
                    </span>
                    <span className="text-xs text-[#7A808B] line-through">
                      {STORE_CONFIG.originalPrice}
                    </span>
                  </div>
                  <span
                    className={`text-xs font-semibold whitespace-nowrap ${
                      outOfStock
                        ? 'text-[#B91C1C]'
                        : isSelected
                          ? 'text-[#5B1829]'
                          : 'text-[#5A606B] group-hover:text-[#111318]'
                    }`}
                  >
                    {outOfStock ? 'غير متوفر' : isSelected ? 'اللون المختار' : 'اختيار اللون'}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

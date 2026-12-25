import {useEffect, useState} from 'react';
import {Shirt} from 'lucide-react';
import {SCRUB_COLORS, STORE_CONFIG, type ScrubColorId} from '../data/store';

interface ProductGalleryProps {
  selectedColorId: ScrubColorId;
  onSelectColor: (colorId: ScrubColorId) => void;
}

export function ProductGallery({selectedColorId, onSelectColor}: ProductGalleryProps) {
  const [showRealLook, setShowRealLook] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setShowRealLook(false);
  }, [selectedColorId]);

  const activeColor = SCRUB_COLORS.find((color) => color.id === selectedColorId) ?? SCRUB_COLORS[0];
  const mainSrc = showRealLook ? STORE_CONFIG.fabricDetailImage : activeColor.image;
  const mainAlt = showRealLook ? STORE_CONFIG.fabricDetailAlt : activeColor.imageAlt;
  const mainFailed = Boolean(failedImages[mainSrc]);

  const markFailed = (src: string) => {
    setFailedImages((prev) => ({...prev, [src]: true}));
  };

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="relative w-full aspect-square lg:aspect-auto lg:flex-1 lg:min-h-[540px] overflow-hidden rounded-lg bg-[#E9E9E6] border border-[#E4E6E8]">
        {mainFailed ? (
          <div
            className="w-full h-full flex flex-col items-center justify-center gap-3 p-8 text-center"
            style={{background: `linear-gradient(145deg, ${activeColor.hex}18, #E9E9E6 60%)`}}
          >
            <Shirt className="w-12 h-12 text-[#5A606B]" strokeWidth={1.5} />
            <p className="font-display text-lg font-semibold text-[#111318]">
              {STORE_CONFIG.productTitle} — {activeColor.nameAr}
            </p>
            <p className="text-sm text-[#5A606B]">{activeColor.note}</p>
          </div>
        ) : (
          <img
            key={mainSrc}
            src={mainSrc}
            alt={mainAlt}
            referrerPolicy="no-referrer"
            onError={() => markFailed(mainSrc)}
            className={`w-full h-full object-cover transition-opacity duration-200 ${
              showRealLook ? 'object-[50%_20%]' : 'object-center'
            }`}
          />
        )}

        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-5 py-4 flex items-end justify-between gap-4">
          <div className="text-white">
            <p className="font-display text-base sm:text-lg font-bold leading-snug">
              {showRealLook ? 'إطلالة حقيقية على اللبس' : `اللون: ${activeColor.nameAr}`}
            </p>
            <p className="text-xs sm:text-sm text-white/85">
              {showRealLook
                ? 'طقم اسكرب PRAXIS كحلي بتطريز الشعار وقصة مريحة'
                : activeColor.note}
            </p>
          </div>
          {!showRealLook && (
            <span
              aria-hidden="true"
              className="w-5 h-5 rounded-full border-2 border-white/90 shrink-0"
              style={{backgroundColor: activeColor.hex}}
            />
          )}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3" role="group" aria-label="صور المنتج">
        {SCRUB_COLORS.map((color) => {
          const outOfStock = !color.inStock;
          const lastOne = color.inStock && color.maxQuantity === 1;
          const isSelected = !showRealLook && !outOfStock && selectedColorId === color.id;

          return (
            <button
              key={color.id}
              type="button"
              disabled={outOfStock}
              aria-disabled={outOfStock}
              onClick={() => {
                if (!outOfStock) {
                  setShowRealLook(false);
                  onSelectColor(color.id);
                }
              }}
              aria-pressed={isSelected}
              aria-label={
                outOfStock ? `اللون ${color.nameAr} غير متوفر حالياً` : `عرض اللون ${color.nameAr}`
              }
              title={outOfStock ? `${color.nameAr} — غير متوفر حالياً` : color.nameAr}
              className={`group relative overflow-hidden rounded-md aspect-square bg-[#E9E9E6] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B1829] ${
                outOfStock
                  ? 'ring-1 ring-[#E4E6E8] opacity-55 grayscale-[60%] cursor-not-allowed'
                  : isSelected
                    ? 'ring-2 ring-[#111318] opacity-100 cursor-pointer'
                    : 'ring-1 ring-[#E4E6E8] opacity-75 hover:opacity-100 cursor-pointer'
              }`}
            >
              {failedImages[color.image] ? (
                <div
                  className="w-full h-full flex items-center justify-center"
                  style={{backgroundColor: `${color.hex}22`}}
                >
                  <Shirt className="w-5 h-5 text-[#5A606B]" />
                </div>
              ) : (
                <img
                  src={color.image}
                  alt={color.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => markFailed(color.image)}
                  className="w-full h-full object-cover object-center"
                />
              )}

              {outOfStock && (
                <>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[2px] -rotate-45 bg-[#B91C1C]/85"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-[#111318]/80 text-[10px] font-bold text-white py-0.5 text-center leading-tight">
                    غير متوفر
                  </span>
                </>
              )}

              {lastOne && (
                <span className="absolute inset-x-0 bottom-0 bg-[#5B1829]/90 text-[10px] font-bold text-white py-0.5 text-center leading-tight">
                  قطعة واحدة
                </span>
              )}

              <span className="sr-only">{color.nameAr}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setShowRealLook(true)}
          aria-pressed={showRealLook}
          aria-label="عرض صورة حقيقية على اللبس"
          className={`group relative overflow-hidden rounded-md aspect-square bg-[#E9E9E6] cursor-pointer transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B1829] ${
            showRealLook
              ? 'ring-2 ring-[#111318] opacity-100'
              : 'ring-1 ring-[#E4E6E8] opacity-75 hover:opacity-100'
          }`}
        >
          {failedImages[STORE_CONFIG.fabricDetailImage] ? (
            <div className="w-full h-full flex items-center justify-center text-xs text-[#5A606B] px-1 text-center">
              على اللبس
            </div>
          ) : (
            <img
              src={STORE_CONFIG.fabricDetailImage}
              alt={STORE_CONFIG.fabricDetailAlt}
              referrerPolicy="no-referrer"
              onError={() => markFailed(STORE_CONFIG.fabricDetailImage)}
              className="w-full h-full object-cover object-[50%_20%]"
            />
          )}
          <span className="sr-only">إطلالة حقيقية على اللبس</span>
        </button>
      </div>
    </div>
  );
}

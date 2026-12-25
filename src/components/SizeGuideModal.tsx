import {useEffect} from 'react';
import {X} from 'lucide-react';
import {SIZE_GUIDE_ROWS, type ScrubSize} from '../data/store';

interface SizeGuideModalProps {
  isOpen: boolean;
  selectedSize: ScrubSize;
  onSelectSize: (size: ScrubSize) => void;
  onClose: () => void;
}

export function SizeGuideModal({
  isOpen,
  selectedSize,
  onSelectSize,
  onClose,
}: SizeGuideModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="size-guide-title"
    >
      <div
        className="w-full max-w-xl bg-white rounded-lg border border-[#E4E6E8] shadow-xl overflow-hidden"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#E4E6E8]">
          <h2 id="size-guide-title" className="font-display text-lg font-bold text-[#111318]">
            جدول المقاسات التقريبي
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق جدول المقاسات"
            className="w-10 h-10 inline-flex items-center justify-center rounded-md text-[#5A606B] hover:text-[#111318] hover:bg-[#F7F7F5] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <p className="text-sm text-[#5A606B] mb-5 leading-relaxed">
            القصة مريحة (Relaxed Fit). لو كنت بين مقاسين، يفضل اختيار المقاس الأكبر لسهولة الحركة أثناء اليوم الدراسي أو الشفت.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right border-collapse">
              <thead>
                <tr className="border-b border-[#E4E6E8] text-[#5A606B] font-medium">
                  <th className="py-3 pl-3">المقاس</th>
                  <th className="py-3 px-2">الوزن المقترح</th>
                  <th className="py-3 px-2">عرض الصدر</th>
                  <th className="py-3 px-2">طول التيشيرت</th>
                  <th className="py-3 px-2">الوسط</th>
                  <th className="py-3 pr-2">طول البنطلون</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E6E8] tabular-nums">
                {SIZE_GUIDE_ROWS.map((row) => {
                  const isCurrent = row.size === selectedSize;
                  return (
                    <tr
                      key={row.size}
                      className={isCurrent ? 'bg-[#5B1829]/6' : 'hover:bg-[#F7F7F5]/60'}
                    >
                      <td className="py-3 pl-3 font-semibold text-[#111318]">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectSize(row.size);
                            onClose();
                          }}
                          className="cursor-pointer hover:text-[#5B1829] transition-colors whitespace-nowrap"
                          title={`اختيار مقاس ${row.size}`}
                        >
                          {row.size}
                        </button>
                      </td>
                      <td className="py-3 px-2 text-[#111318] whitespace-nowrap">
                        {row.weightRangeKg}
                      </td>
                      <td className="py-3 px-2 text-[#5A606B] whitespace-nowrap">{row.chestCm}</td>
                      <td className="py-3 px-2 text-[#5A606B] whitespace-nowrap">
                        {row.topLengthCm}
                      </td>
                      <td className="py-3 px-2 text-[#5A606B] whitespace-nowrap">{row.waistCm}</td>
                      <td className="py-3 pr-2 text-[#5A606B] whitespace-nowrap">
                        {row.pantsLengthCm}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-5 pt-4 border-t border-[#E4E6E8] flex items-center justify-between gap-4">
            <span className="text-xs text-[#5A606B]">اضغط على المقاس لاختياره مباشرة</span>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 min-h-[40px] text-sm font-medium text-[#111318] bg-[#F7F7F5] hover:bg-[#E9E9E6] rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              إغلاق
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

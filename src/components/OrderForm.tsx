import {useEffect, useState, type FormEvent} from 'react';
import {
  AlertCircle,
  Check,
  Loader2,
  Minus,
  Plus,
  Ruler,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import {
  ACADEMIC_YEARS,
  EGYPT_GOVERNORATES,
  EGYPT_UNIVERSITIES,
  FACULTIES,
  SCRUB_COLORS,
  SCRUB_SIZES,
  STORE_CONFIG,
  cartItemKey,
  isValidEgyptianMobile,
  normalizePhoneDigits,
  type CartItem,
  type ScrubColorId,
  type ScrubSize,
} from '../data/store';

interface OrderFormProps {
  selectedColorId: ScrubColorId;
  onSelectColor: (colorId: ScrubColorId) => void;
  selectedSize: ScrubSize;
  onSelectSize: (size: ScrubSize) => void;
  onOpenSizeGuide: () => void;
  cartItems: CartItem[];
  onAddToCart: (colorId: ScrubColorId, size: ScrubSize, quantity: number) => void;
  onRemoveCartItem: (colorId: ScrubColorId, size: ScrubSize) => void;
  onClearCart: () => void;
  onOpenCart: () => void;
}

interface OrderConfirmation {
  orderRef: string;
  items: Array<{
    colorId: ScrubColorId;
    colorName: string;
    size: ScrubSize;
    quantity: number;
    lineTotal: number;
  }>;
  totalUnits: number;
  fullName: string;
  phone: string;
  governorate: string;
  address: string;
  university: string;
  faculty: string;
  academicYear: string;
  total: number;
}

type FormErrors = Partial<
  Record<
    'fullName' | 'phone' | 'governorate' | 'address' | 'university' | 'faculty' | 'academicYear',
    string
  >
>;

export function OrderForm({
  selectedColorId,
  onSelectColor,
  selectedSize,
  onSelectSize,
  onOpenSizeGuide,
  cartItems,
  onAddToCart,
  onRemoveCartItem,
  onClearCart,
  onOpenCart,
}: OrderFormProps) {
  const [quantity, setQuantity] = useState(1);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [governorate, setGovernorate] = useState('');
  const [address, setAddress] = useState('');
  const [university, setUniversity] = useState('');
  const [faculty, setFaculty] = useState('');
  const [academicYear, setAcademicYear] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [addedToast, setAddedToast] = useState(false);
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);

  const activeColor = SCRUB_COLORS.find((color) => color.id === selectedColorId) ?? SCRUB_COLORS[0];
  const maxQuantity = activeColor.maxQuantity ?? 20;

  useEffect(() => {
    setQuantity((prev) => (prev > maxQuantity ? maxQuantity : prev));
  }, [maxQuantity]);

  useEffect(() => {
    if (!addedToast) return;
    const timer = window.setTimeout(() => setAddedToast(false), 3500);
    return () => window.clearTimeout(timer);
  }, [addedToast]);

  const salePrice = STORE_CONFIG.salePrice;
  const originalPrice = STORE_CONFIG.originalPrice;
  const hasCartItems = cartItems.length > 0;
  const effectiveItems: CartItem[] = hasCartItems
    ? cartItems
    : [{colorId: selectedColorId, size: selectedSize, quantity}];
  const totalUnits = effectiveItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalSale = salePrice * totalUnits;
  const totalOriginal = originalPrice * totalUnits;
  const totalSavings = totalOriginal - totalSale;

  const handleAddToCart = () => {
    if (!activeColor.inStock) return;
    onAddToCart(selectedColorId, selectedSize, quantity);
    setAddedToast(true);
    setSubmitError(null);
  };

  const clearFieldError = (field: keyof FormErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({...prev, [field]: undefined}));
    }
    if (submitError) {
      setSubmitError(null);
    }
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (fullName.trim().length < 2) {
      next.fullName = 'يرجى كتابة الاسم بالكامل.';
    }
    if (!phone.trim()) {
      next.phone = 'يرجى إدخال رقم الهاتف.';
    } else if (!isValidEgyptianMobile(phone)) {
      next.phone = 'أدخل رقم موبايل مصري صحيح مكون من 11 رقماً.';
    }
    if (!governorate.trim()) {
      next.governorate = 'يرجى اختيار المحافظة.';
    }
    if (address.trim().length < 5) {
      next.address = 'يرجى كتابة العنوان بالتفصيل.';
    }
    if (university.trim().length < 2) {
      next.university = 'يرجى اختيار أو كتابة الجامعة.';
    }
    if (faculty.trim().length < 2) {
      next.faculty = 'يرجى اختيار أو كتابة الكلية.';
    }
    if (!academicYear.trim()) {
      next.academicYear = 'يرجى اختيار الفرقة الدراسية.';
    }
    return next;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const normalizedPhone = normalizePhoneDigits(phone);
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          items: effectiveItems.map((item) => ({
            colorId: item.colorId,
            size: item.size,
            quantity: item.quantity,
          })),
          fullName: fullName.trim(),
          phone: normalizedPhone,
          governorate: governorate.trim(),
          address: address.trim(),
          university: university.trim(),
          faculty: faculty.trim(),
          academicYear: academicYear.trim(),
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data || !data.ok) {
        setSubmitError(
          (data && 'error' in data && typeof data.error === 'string' && data.error) ||
            'حدث خطأ أثناء إرسال الطلب. يرجى المحاولة مرة أخرى.'
        );
        return;
      }

      const confirmedItems = effectiveItems.map((item) => {
        const color = SCRUB_COLORS.find((entry) => entry.id === item.colorId) ?? SCRUB_COLORS[0];
        return {
          colorId: item.colorId,
          colorName: color.nameAr,
          size: item.size,
          quantity: item.quantity,
          lineTotal: item.quantity * salePrice,
        };
      });

      setConfirmation({
        orderRef: data.orderRef,
        items: confirmedItems,
        totalUnits: data.totalUnits ?? totalUnits,
        fullName: fullName.trim(),
        phone: normalizedPhone,
        governorate: governorate.trim(),
        address: address.trim(),
        university: university.trim(),
        faculty: faculty.trim(),
        academicYear: academicYear.trim(),
        total: data.total,
      });

      if (hasCartItems) {
        onClearCart();
      }
    } catch {
      setSubmitError('تعذر الاتصال بالخادم. تأكد من الإنترنت وحاول مرة أخرى.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setConfirmation(null);
    setQuantity(1);
    setFullName('');
    setPhone('');
    setGovernorate('');
    setAddress('');
    setUniversity('');
    setFaculty('');
    setAcademicYear('');
    setErrors({});
    setSubmitError(null);
  };

  const inputClasses = (hasError?: string) =>
    `w-full min-h-[46px] px-3.5 py-2.5 text-sm text-[#111318] bg-[#FBFBFB] border rounded-md transition-colors placeholder:text-[#8A909B] focus:outline-none focus:bg-white focus:ring-2 ${
      hasError
        ? 'border-[#B91C1C] focus:border-[#B91C1C] focus:ring-[#B91C1C]/20'
        : 'border-[#D7DBE0] focus:border-[#111318] focus:ring-[#111318]/10'
    }`;

  if (confirmation) {
    return (
      <div className="bg-white/95 backdrop-blur-[2px] border border-[#E4E6E8] rounded-lg p-6 sm:p-8 flex flex-col justify-between h-full">
        <div>
          <p
            dir="ltr"
            className="inline-block font-display text-lg font-extrabold text-[#5B1829] tracking-[0.22em] mb-2"
          >
            {STORE_CONFIG.brandName}
          </p>
          <div className="flex items-center gap-2.5 mb-2">
            <span className="w-7 h-7 rounded-full bg-[#15803D] text-white inline-flex items-center justify-center shrink-0">
              <Check className="w-4 h-4" strokeWidth={2.5} />
            </span>
            <h2 className="font-display text-2xl sm:text-[28px] font-bold text-[#111318] leading-tight">
              تم استلام طلبك بنجاح
            </h2>
          </div>

          <p className="text-sm text-[#5A606B] leading-relaxed mb-6">
            وصل طلبك لإدارة{' '}
            <span className="font-semibold text-[#111318]">{STORE_CONFIG.brandName}</span> بنجاح
            برقم{' '}
            <span className="font-semibold text-[#111318]" dir="ltr">
              {confirmation.orderRef}
            </span>
            ، وسيتم التواصل معك على رقمك لتأكيد موعد التوصيل.
          </p>

          <dl className="divide-y divide-[#E4E6E8] border-y border-[#E4E6E8] text-sm mb-6">
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-[#5A606B]">رقم الطلب</dt>
              <dd className="font-bold text-[#111318] tabular-nums" dir="ltr">
                {confirmation.orderRef}
              </dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-[#5A606B]">المنتج</dt>
              <dd className="font-semibold text-[#111318]">{STORE_CONFIG.productTitle}</dd>
            </div>
            <div className="py-3 flex flex-col gap-2">
              <dt className="text-[#5A606B]">القطع المطلوبة ({confirmation.totalUnits})</dt>
              <dd className="flex flex-col gap-1.5">
                {confirmation.items.map((item) => (
                  <div
                    key={cartItemKey(item.colorId, item.size)}
                    className="flex items-center justify-between gap-4 font-semibold text-[#111318]"
                  >
                    <span>
                      {item.colorName} · {item.size} · ×{item.quantity}
                    </span>
                    <span className="tabular-nums text-[#5A606B] font-medium">
                      {item.lineTotal} {STORE_CONFIG.currency}
                    </span>
                  </div>
                ))}
              </dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-[#5A606B]">الاسم</dt>
              <dd className="font-medium text-[#111318]">{confirmation.fullName}</dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-[#5A606B]">رقم الهاتف</dt>
              <dd className="font-medium text-[#111318] tabular-nums" dir="ltr">
                {confirmation.phone}
              </dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-[#5A606B]">المحافظة</dt>
              <dd className="font-medium text-[#111318]">{confirmation.governorate}</dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-[#5A606B]">العنوان</dt>
              <dd className="font-medium text-[#111318] text-left max-w-[65%]">
                {confirmation.address}
              </dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-[#5A606B]">الجامعة</dt>
              <dd className="font-medium text-[#111318]">{confirmation.university}</dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-[#5A606B]">الكلية والفرقة</dt>
              <dd className="font-medium text-[#111318]">
                {confirmation.faculty} · {confirmation.academicYear}
              </dd>
            </div>
            <div className="py-3.5 flex items-center justify-between gap-4">
              <dt className="font-semibold text-[#111318]">الإجمالي المطلوب</dt>
              <dd className="flex items-baseline gap-2.5 tabular-nums">
                <span className="text-sm text-[#7A808B] line-through">
                  {confirmation.totalUnits * originalPrice} {STORE_CONFIG.currency}
                </span>
                <span className="font-display text-xl font-bold text-[#5B1829]">
                  {confirmation.total} {STORE_CONFIG.currency}
                </span>
              </dd>
            </div>
          </dl>
        </div>

        <button
          type="button"
          onClick={resetForm}
          className="w-full min-h-[48px] px-5 py-3 inline-flex items-center justify-center gap-2 text-sm font-bold text-[#111318] bg-[#F7F7F5] hover:bg-[#E9E9E6] border border-[#E4E6E8] transition-colors rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B1829]"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>تسجيل طلب جديد</span>
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white/95 backdrop-blur-[2px] border border-[#E4E6E8] rounded-lg p-6 sm:p-8 flex flex-col justify-between h-full">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <div className="border-b border-[#E4E6E8] pb-5">
          <div
            dir="ltr"
            className="inline-block font-display text-xl sm:text-2xl font-extrabold text-[#5B1829] tracking-[0.24em] mb-2"
          >
            {STORE_CONFIG.brandName}
          </div>
          <h2 className="font-display text-2xl sm:text-[32px] font-extrabold text-[#111318] leading-tight text-balance">
            {STORE_CONFIG.productTitle}
          </h2>
          <p className="mt-1.5 text-sm text-[#5A606B] leading-relaxed">
            {STORE_CONFIG.productSubtitle}
          </p>
          <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 tabular-nums">
            <span className="font-display text-3xl sm:text-[34px] font-extrabold text-[#111318]">
              {salePrice} {STORE_CONFIG.currency}
            </span>
            <span
              className="text-lg font-medium text-[#7A808B] line-through decoration-[#B91C1C]/80 decoration-2"
              aria-label={`السعر قبل الخصم ${originalPrice} جنيه`}
            >
              {originalPrice} {STORE_CONFIG.currency}
            </span>
            <span className="text-xs font-medium text-[#5B1829]">
              وفر {originalPrice - salePrice} {STORE_CONFIG.currency}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-5">
          <div>
            <div className="flex items-center justify-between gap-4 mb-2.5">
              <span className="text-sm font-semibold text-[#111318]">اختر اللون</span>
              <span className="text-xs text-[#5A606B]">{activeColor.nameAr}</span>
            </div>
            <div className="grid grid-cols-3 gap-2.5" role="radiogroup" aria-label="اختر لون الاسكرب">
              {SCRUB_COLORS.map((color) => {
                const isSelected = selectedColorId === color.id && color.inStock;
                const outOfStock = !color.inStock;
                const lastOne = color.inStock && color.maxQuantity === 1;

                return (
                  <button
                    key={color.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    aria-disabled={outOfStock}
                    disabled={outOfStock}
                    title={
                      outOfStock
                        ? `${color.nameAr} — غير متوفر حالياً`
                        : lastOne
                          ? `${color.nameAr} — متوفر قطعة واحدة فقط`
                          : color.nameAr
                    }
                    onClick={() => {
                      if (!outOfStock) onSelectColor(color.id);
                    }}
                    className={`relative min-h-[46px] px-3 py-2 rounded-md border flex flex-col items-center justify-center gap-0.5 text-sm font-semibold transition-all overflow-hidden whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B1829] ${
                      outOfStock
                        ? 'border-[#E4E6E8] bg-[#F3F3F1] text-[#8A909B] cursor-not-allowed opacity-85'
                        : isSelected
                          ? 'border-[#111318] bg-[#111318] text-white cursor-pointer'
                          : 'border-[#D7DBE0] bg-white text-[#111318] hover:border-[#111318] cursor-pointer'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={`w-3.5 h-3.5 rounded-full shrink-0 ${
                          isSelected ? 'ring-1 ring-white/80' : 'ring-1 ring-black/15'
                        } ${outOfStock ? 'opacity-40' : ''}`}
                        style={{backgroundColor: color.hex}}
                      />
                      <span className={outOfStock ? 'line-through decoration-[#B91C1C] decoration-2' : ''}>
                        {color.nameAr}
                      </span>
                    </span>
                    {outOfStock && (
                      <span className="text-[10px] font-medium text-[#B91C1C] leading-none">
                        غير متوفر
                      </span>
                    )}
                    {lastOne && (
                      <span
                        className={`text-[10px] font-semibold leading-none ${
                          isSelected ? 'text-[#FDE68A]' : 'text-[#5B1829]'
                        }`}
                      >
                        متبقي قطعة واحدة
                      </span>
                    )}
                    {outOfStock && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1.5px] -rotate-12 bg-[#B91C1C]/45"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-4 items-end">
            <div>
              <div className="flex items-center justify-between gap-4 mb-2.5">
                <span className="text-sm font-semibold text-[#111318]">المقاس</span>
                <button
                  type="button"
                  onClick={onOpenSizeGuide}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A606B] hover:text-[#111318] underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>جدول المقاسات</span>
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2.5" role="radiogroup" aria-label="اختر المقاس">
                {SCRUB_SIZES.map((size) => {
                  const isSelected = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => onSelectSize(size)}
                      className={`min-h-[46px] px-3 py-2 rounded-md border text-sm font-bold tracking-wide transition-all cursor-pointer tabular-nums whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B1829] ${
                        isSelected
                          ? 'border-[#111318] bg-[#111318] text-white'
                          : 'border-[#D7DBE0] bg-white text-[#111318] hover:border-[#111318]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-sm font-semibold text-[#111318] mb-2.5">الكمية</span>
              <div className="inline-flex items-center border border-[#D7DBE0] rounded-md bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  disabled={quantity <= 1}
                  aria-label="تقليل الكمية"
                  className="w-11 h-[44px] inline-flex items-center justify-center text-[#111318] hover:bg-[#F7F7F5] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-bold tabular-nums text-[#111318]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((prev) => Math.min(maxQuantity, prev + 1))}
                  disabled={quantity >= maxQuantity}
                  aria-label="زيادة الكمية"
                  className="w-11 h-[44px] inline-flex items-center justify-center text-[#111318] hover:bg-[#F7F7F5] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {maxQuantity === 1 && (
            <p className="-mt-3 text-xs font-medium text-[#5B1829]">
              قطعة واحدة فقط متوفرة من اللون {activeColor.nameAr}
            </p>
          )}

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!activeColor.inStock}
              className="w-full min-h-[46px] px-5 py-2.5 inline-flex items-center justify-center gap-2 text-sm font-bold text-[#111318] bg-[#F7F7F5] hover:bg-[#E9E9E6] border border-[#D7DBE0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B1829]"
            >
              <ShoppingBag className="w-4 h-4 text-[#5B1829]" aria-hidden="true" />
              <span>
                أضف إلى السلة ({activeColor.nameAr} · {selectedSize} · ×{quantity})
              </span>
            </button>

            {addedToast && (
              <div className="flex items-center justify-between gap-3 text-xs text-[#15803D]">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>تمت الإضافة إلى سلة المنتجات</span>
                </span>
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="font-bold text-[#111318] underline underline-offset-4 hover:text-[#5B1829] cursor-pointer whitespace-nowrap"
                >
                  عرض السلة ({totalUnits})
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-[#E4E6E8] pt-5 flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="customer-name" className="block text-sm font-medium text-[#111318] mb-1.5">
                الاسم
              </label>
              <input
                id="customer-name"
                type="text"
                autoComplete="name"
                placeholder="الاسم ثلاثي أو بالكامل"
                value={fullName}
                onChange={(event) => {
                  setFullName(event.target.value);
                  clearFieldError('fullName');
                }}
                aria-invalid={Boolean(errors.fullName)}
                className={inputClasses(errors.fullName)}
              />
              {errors.fullName && (
                <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                  {errors.fullName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="customer-phone" className="block text-sm font-medium text-[#111318] mb-1.5">
                الرقم
              </label>
              <input
                id="customer-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                dir="ltr"
                placeholder="01XXXXXXXXX"
                value={phone}
                onChange={(event) => {
                  setPhone(event.target.value);
                  clearFieldError('phone');
                }}
                aria-invalid={Boolean(errors.phone)}
                className={`${inputClasses(errors.phone)} text-right tabular-nums`}
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                  {errors.phone}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="customer-governorate"
                className="block text-sm font-medium text-[#111318] mb-1.5"
              >
                المحافظة
              </label>
              <select
                id="customer-governorate"
                value={governorate}
                onChange={(event) => {
                  setGovernorate(event.target.value);
                  clearFieldError('governorate');
                }}
                aria-invalid={Boolean(errors.governorate)}
                className={`${inputClasses(errors.governorate)} cursor-pointer`}
              >
                <option value="">اختر المحافظة</option>
                {EGYPT_GOVERNORATES.map((gov) => (
                  <option key={gov} value={gov}>
                    {gov}
                  </option>
                ))}
              </select>
              {errors.governorate && (
                <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                  {errors.governorate}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="customer-address"
                className="block text-sm font-medium text-[#111318] mb-1.5"
              >
                العنوان
              </label>
              <input
                id="customer-address"
                type="text"
                autoComplete="street-address"
                placeholder="المنطقة · الشارع / رقم العمارة"
                value={address}
                onChange={(event) => {
                  setAddress(event.target.value);
                  clearFieldError('address');
                }}
                aria-invalid={Boolean(errors.address)}
                className={inputClasses(errors.address)}
              />
              {errors.address && (
                <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                  {errors.address}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="customer-university"
              className="block text-sm font-medium text-[#111318] mb-1.5"
            >
              الجامعة
            </label>
            <input
              id="customer-university"
              type="text"
              list="university-list"
              placeholder="اختر أو اكتب اسم الجامعة"
              value={university}
              onChange={(event) => {
                setUniversity(event.target.value);
                clearFieldError('university');
              }}
              aria-invalid={Boolean(errors.university)}
              className={inputClasses(errors.university)}
            />
            <datalist id="university-list">
              {EGYPT_UNIVERSITIES.map((uni) => (
                <option key={uni} value={uni} />
              ))}
            </datalist>
            {errors.university && (
              <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                {errors.university}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="customer-faculty"
                className="block text-sm font-medium text-[#111318] mb-1.5"
              >
                الكلية
              </label>
              <input
                id="customer-faculty"
                type="text"
                list="faculty-list"
                placeholder="اختر أو اكتب الكلية"
                value={faculty}
                onChange={(event) => {
                  setFaculty(event.target.value);
                  clearFieldError('faculty');
                }}
                aria-invalid={Boolean(errors.faculty)}
                className={inputClasses(errors.faculty)}
              />
              <datalist id="faculty-list">
                {FACULTIES.map((fac) => (
                  <option key={fac} value={fac} />
                ))}
              </datalist>
              {errors.faculty && (
                <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                  {errors.faculty}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="customer-year"
                className="block text-sm font-medium text-[#111318] mb-1.5"
              >
                الفرقة
              </label>
              <select
                id="customer-year"
                value={academicYear}
                onChange={(event) => {
                  setAcademicYear(event.target.value);
                  clearFieldError('academicYear');
                }}
                aria-invalid={Boolean(errors.academicYear)}
                className={`${inputClasses(errors.academicYear)} cursor-pointer`}
              >
                <option value="">اختر الفرقة</option>
                {ACADEMIC_YEARS.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
              {errors.academicYear && (
                <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                  {errors.academicYear}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-[#E4E6E8] pt-5 flex flex-col gap-3">
          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{submitError}</span>
            </div>
          )}

          {hasCartItems && (
            <div className="mb-1 pb-4 border-b border-[#E4E6E8] flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="font-bold text-[#111318]">
                  ملخص السلة ({totalUnits}{' '}
                  {totalUnits === 1 ? 'طقم' : totalUnits === 2 ? 'طقمان' : 'أطقم'})
                </span>
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="font-semibold text-[#5B1829] hover:underline underline-offset-4 cursor-pointer"
                >
                  تعديل السلة
                </button>
              </div>
              <ul className="divide-y divide-[#EFEFED]">
                {cartItems.map((item) => {
                  const color =
                    SCRUB_COLORS.find((entry) => entry.id === item.colorId) ?? SCRUB_COLORS[0];
                  return (
                    <li
                      key={cartItemKey(item.colorId, item.size)}
                      className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-xs sm:text-sm"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={color.image}
                          alt={color.imageAlt}
                          referrerPolicy="no-referrer"
                          className="w-9 h-9 rounded object-cover border border-[#E4E6E8] shrink-0"
                        />
                        <div className="min-w-0">
                          <span className="font-semibold text-[#111318] block truncate">
                            {color.nameAr} · {item.size} · ×{item.quantity}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 tabular-nums">
                        <span className="font-bold text-[#111318]">
                          {item.quantity * salePrice} {STORE_CONFIG.currency}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveCartItem(item.colorId, item.size)}
                          aria-label={`حذف ${color.nameAr} مقاس ${item.size}`}
                          className="p-1 text-[#7A808B] hover:text-[#B91C1C] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <div className="flex items-center justify-between gap-4 text-sm">
            <span className="text-[#5A606B]">
              {hasCartItems
                ? `إجمالي السلة (${totalUnits} ${totalUnits === 1 ? 'طقم' : totalUnits === 2 ? 'طقمان' : 'أطقم'})`
                : `الإجمالي (${activeColor.nameAr} · ${selectedSize} · ×${quantity})`}
            </span>
            <span className="flex items-baseline gap-2 tabular-nums">
              <span className="text-xs text-[#7A808B] line-through">
                {totalOriginal} {STORE_CONFIG.currency}
              </span>
              <span className="font-display text-lg font-extrabold text-[#111318]">
                {totalSale} {STORE_CONFIG.currency}
              </span>
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[50px] px-6 py-3 inline-flex items-center justify-center gap-2.5 text-base font-bold text-white bg-[#111318] hover:bg-[#5B1829] disabled:opacity-65 disabled:cursor-not-allowed transition-colors rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B1829] focus-visible:ring-offset-2"
          >
            {submitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>جاري تسجيل طلبك...</span>
              </>
            ) : (
              <>
                <Check className="w-5 h-5" />
                <span>{hasCartItems ? `تأكيد طلب السلة (${totalUnits})` : 'تأكيد الطلب'}</span>
              </>
            )}
          </button>

          <p className="text-xs text-[#5A606B] text-center">
            يتم إرسال تأكيد الطلب مباشرة دون الحاجة لمغادرة الصفحة · وفر {totalSavings}{' '}
            {STORE_CONFIG.currency} على طلبك الحالي
          </p>
        </div>
      </form>
    </div>
  );
}

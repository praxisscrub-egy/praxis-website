export type ScrubColorId = 'burgundy' | 'navy' | 'black';
export type ScrubSize = 'XL' | 'XXL' | 'XXXL';

export interface ScrubColorOption {
  id: ScrubColorId;
  nameAr: string;
  nameEn: string;
  hex: string;
  image: string;
  imageAlt: string;
  note: string;
  inStock: boolean;
  maxQuantity?: number;
}

export interface SizeGuideRow {
  size: ScrubSize;
  weightRangeKg: string;
  chestCm: string;
  topLengthCm: string;
  waistCm: string;
  pantsLengthCm: string;
}

export interface StoreFeature {
  number: string;
  title: string;
  description: string;
}

export interface CartItem {
  colorId: ScrubColorId;
  size: ScrubSize;
  quantity: number;
}

export interface ReviewReply {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface CustomerReview {
  id: string;
  name: string;
  university: string;
  colorId: ScrubColorId;
  rating: number;
  comment: string;
  createdAt: string;
  replies: ReviewReply[];
}

export const STORE_CONFIG = {
  brandName: 'PRAXIS',
  logoBackgroundUrl: '/assets/aistudio/WhatsApp_Image_2026-12-23_at_9.03.24_AM_f477f97b.jpeg',
  productTitle: 'طقم اسكرب طبي كامل',
  productSubtitle: 'تيشيرت برقبة V مع جيب صدر عملي وبنطلون بقصة مريحة',
  originalPrice: 1100,
  salePrice: 900,
  currency: 'ج.م',
  fabricDetailImage: '/assets/aistudio/image_160751db.png',
  fabricDetailAlt: 'صورة حقيقية لطقم اسكرب PRAXIS الطبي باللون الكحلي',
} as const;

export const SCRUB_COLORS: ScrubColorOption[] = [
  {
    id: 'burgundy',
    nameAr: 'برجاندي',
    nameEn: 'Burgundy',
    hex: '#5B1829',
    image: '/assets/aistudio/image_57522b61.png',
    imageAlt: 'طقم اسكرب طبي PRAXIS للرجال والنساء باللون البرجاندي مع تطريز الشعار',
    note: 'عنابي داكن للرجال والنساء بشريط فضي وتطريز PRAXIS',
    inStock: true,
  },
  {
    id: 'navy',
    nameAr: 'كحلي',
    nameEn: 'Navy',
    hex: '#1B2A4A',
    image: '/assets/aistudio/image_77488994.png',
    imageAlt: 'طقم اسكرب طبي PRAXIS باللون الكحلي مع تفاصيل التطريز والخامة والجيوب',
    note: 'كحلي كلاسيكي عملي بشريط فضي وتطريز PRAXIS',
    inStock: true,
  },
  {
    id: 'black',
    nameAr: 'أسود',
    nameEn: 'Black',
    hex: '#17181A',
    image: '/assets/aistudio/image_27e9d946.png',
    imageAlt: 'طقم اسكرب طبي PRAXIS للرجال والنساء باللون الأسود مع تطريز الشعار',
    note: 'أسود أنيق للرجال والنساء بشريط فضي وتطريز PRAXIS',
    inStock: true,
  },
];

export const SCRUB_SIZES: ScrubSize[] = ['XL', 'XXL', 'XXXL'];

export const SIZE_GUIDE_ROWS: SizeGuideRow[] = [
  {
    size: 'XL',
    weightRangeKg: '82 - 92 كجم',
    chestCm: '116 سم',
    topLengthCm: '74 سم',
    waistCm: '90 - 98 سم',
    pantsLengthCm: '104 سم',
  },
  {
    size: 'XXL',
    weightRangeKg: '92 - 105 كجم',
    chestCm: '122 سم',
    topLengthCm: '76 سم',
    waistCm: '98 - 108 سم',
    pantsLengthCm: '106 سم',
  },
  {
    size: 'XXXL',
    weightRangeKg: '105 - 120 كجم',
    chestCm: '130 سم',
    topLengthCm: '78 سم',
    waistCm: '108 - 118 سم',
    pantsLengthCm: '108 سم',
  },
];

export const EGYPT_GOVERNORATES: string[] = [
  'القاهرة',
  'الجيزة',
  'الإسكندرية',
  'الدقهلية',
  'البحر الأحمر',
  'البحيرة',
  'الفيوم',
  'الغربية',
  'الإسماعيلية',
  'المنوفية',
  'المنيا',
  'القليوبية',
  'الوادي الجديد',
  'السويس',
  'أسوان',
  'أسيوط',
  'بني سويف',
  'بورسعيد',
  'دمياط',
  'الشرقية',
  'جنوب سيناء',
  'كفر الشيخ',
  'مطروح',
  'الأقصر',
  'قنا',
  'شمال سيناء',
  'سوهاج',
];

export const EGYPT_UNIVERSITIES: string[] = [
  'جامعة القاهرة',
  'جامعة عين شمس',
  'جامعة الإسكندرية',
  'جامعة المنصورة',
  'جامعة الزقازيق',
  'جامعة طنطا',
  'جامعة أسيوط',
  'جامعة حلوان',
  'جامعة بنها',
  'جامعة المنوفية',
  'جامعة المنيا',
  'جامعة قناة السويس',
  'جامعة سوهاج',
  'جامعة الفيوم',
  'جامعة بني سويف',
  'جامعة كفر الشيخ',
  'جامعة جنوب الوادي',
  'جامعة أسوان',
  'جامعة دمياط',
  'جامعة بورسعيد',
  'جامعة مدينة السادات',
  'جامعة دمنهور',
  'جامعة الأزهر',
  'جامعة الوادي الجديد',
  'جامعة السويس',
  'جامعة الأقصر',
  'جامعة مطروح',
  'جامعة القاهرة الأهلية',
  'جامعة عين شمس الأهلية',
  'جامعة الإسكندرية الأهلية',
  'جامعة حلوان الأهلية',
  'جامعة المنصورة الأهلية',
  'جامعة بنها الأهلية',
  'جامعة المنوفية الأهلية',
  'جامعة بني سويف الأهلية',
  'جامعة أسيوط الأهلية',
  'جامعة جنوب الوادي الأهلية',
  'جامعة المنيا الأهلية',
  'جامعة شرق بورسعيد الأهلية',
  'جامعة الزقازيق الأهلية',
  'جامعة الإسماعيلية الجديدة الأهلية',
  'جامعة السويس الأهلية',
  'جامعة دمنهور الأهلية',
  'جامعة سوهاج الأهلية',
  'جامعة كفر الشيخ الأهلية',
  'جامعة الوادي الجديد الأهلية',
  'جامعة الفيوم الأهلية',
  'جامعة طنطا الأهلية',
  'جامعة الأقصر الأهلية',
  'جامعة دمياط الأهلية',
  'جامعة مدينة السادات الأهلية',
  'جامعة الجلالة الأهلية',
  'جامعة المنصورة الجديدة الأهلية',
  'جامعة العلمين الدولية الأهلية',
  'جامعة الملك سلمان الدولية الأهلية',
  'جامعة النيل الأهلية',
  'الجامعة المصرية للتعلم الإلكتروني الأهلية',
  'الجامعة الأهلية الفرنسية في مصر',
  'جامعة مصر للمعلوماتية',
  'جامعة 6 أكتوبر',
  'جامعة مصر للعلوم والتكنولوجيا',
  'الجامعة البريطانية في مصر',
  'جامعة مصر الدولية',
  'جامعة الدلتا للعلوم والتكنولوجيا',
  'جامعة حورس',
  'جامعة النهضة',
  'جامعة بدر',
  'جامعة سينا',
  'جامعة ميريت',
  'جامعة فاروس',
  'الجامعة الحديثة للتكنولوجيا والمعلومات',
  'جامعة دراية',
  'جامعة هليوبوليس',
  'جامعة الروسية في مصر',
  'جامعة المستقبل',
  'جامعة أكتوبر للعلوم الحديثة والآداب',
  'الجامعة الألمانية بالقاهرة',
  'جامعة سفنكس',
  'جامعة رشيد',
  'جامعة اللوتس',
  'جامعة مايو',
  'جامعة الريادة للعلوم والتكنولوجيا',
  'جامعة الحياة',
];

export const FACULTIES: string[] = [
  'طب بشري',
  'طب أسنان',
  'صيدلة',
  'علاج طبيعي',
  'تمريض',
  'طب بيطري',
  'علوم صحية تطبيقية',
  'علوم',
];

export const ACADEMIC_YEARS: string[] = [
  'استشاري',
  'الفرقة الأولى',
  'الفرقة الثانية',
  'الفرقة الثالثة',
  'الفرقة الرابعة',
  'الفرقة الخامسة',
  'الفرقة السادسة',
  'امتياز / خريج',
];

export const STORE_FEATURES: StoreFeature[] = [
  {
    number: '01',
    title: 'خامة قطنية مريحة وتتنفس',
    description:
      'نسيج قطني مخلوط ناعم يتحمل الحركة اليومية وساعات التدريب والشفتات الطويلة بدون احتباس حرارة.',
  },
  {
    number: '02',
    title: 'خياطة مزدوجة وثبات ألوان',
    description:
      'تقفيل متقن عند الياقة والجيوب والأكتاف، مع صباغة عالية الثبات للبرجاندي والكحلي والأسود مع الغسيل المستمر.',
  },
  {
    number: '03',
    title: 'قصة عملية وجيوب واسعة',
    description:
      'تيشيرت برقبة V مرتبة وجيب صدر متوازن مع بنطلون بقصة مستقيمة مريحة تناسب مقاسات XL وXXL وXXXL.',
  },
];

export const RATING_LABELS: Record<number, string> = {
  1: 'سيئ',
  2: 'مقبول',
  3: 'جيد',
  4: 'جيد جداً',
  5: 'ممتاز',
};

export const CART_STORAGE_KEY = 'praxis_cart_v1';
export const VISIT_SESSION_KEY = 'praxis_visit_counted_v1';
export const REVIEW_TOKENS_STORAGE_KEY = 'praxis_review_tokens_v1';

export function cartItemKey(colorId: ScrubColorId, size: ScrubSize): string {
  return `${colorId}_${size}`;
}

export function normalizePhoneDigits(raw: string): string {
  return raw
    .replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
    .replace(/[^\d+]/g, '');
}

export function isValidEgyptianMobile(raw: string): boolean {
  const digits = normalizePhoneDigits(raw).replace(/^\+/, '');
  return /^(01[0125]\d{8}|201[0125]\d{8})$/.test(digits);
}

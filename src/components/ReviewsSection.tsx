import {useCallback, useEffect, useState, type FormEvent} from 'react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  Loader2,
  MessageSquare,
  Send,
  Star,
  Trash2,
} from 'lucide-react';
import {
  EGYPT_UNIVERSITIES,
  RATING_LABELS,
  REVIEW_TOKENS_STORAGE_KEY,
  SCRUB_COLORS,
  STORE_CONFIG,
  type CustomerReview,
  type ScrubColorId,
} from '../data/store';

interface ReviewsSectionProps {
  isOpen: boolean;
  onToggleOpen: () => void;
}

function loadSavedTokens(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(REVIEW_TOKENS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: Record<string, string> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === 'string' && value.length > 0) {
        out[key] = value;
      }
    }
    return out;
  } catch {
    return {};
  }
}

function formatArabicDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export function ReviewsSection({isOpen, onToggleOpen}: ReviewsSectionProps) {
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [tokens, setTokens] = useState<Record<string, string>>(() => loadSavedTokens());
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [university, setUniversity] = useState('');
  const [colorId, setColorId] = useState<ScrubColorId>('burgundy');
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [comment, setComment] = useState('');
  const [formErrors, setFormErrors] = useState<{
    name?: string;
    rating?: string;
    comment?: string;
  }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [replyAuthor, setReplyAuthor] = useState('');
  const [replyText, setReplyText] = useState('');
  const [replyError, setReplyError] = useState<string | null>(null);
  const [replySubmitting, setReplySubmitting] = useState(false);
  const [sortOrder, setSortOrder] = useState<'oldest' | 'newest'>('oldest');

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const response = await fetch('/api/reviews', {cache: 'no-store'});
      const data = await response.json().catch(() => null);
      if (!response.ok || !data || !data.ok || !Array.isArray(data.reviews)) {
        setLoadError('تعذر تحميل التقييمات حالياً.');
        return;
      }
      setReviews(data.reviews);
    } catch {
      setLoadError('تعذر الاتصال بالخادم لتحميل التقييمات.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchReviews();
  }, [fetchReviews]);

  useEffect(() => {
    try {
      window.localStorage.setItem(REVIEW_TOKENS_STORAGE_KEY, JSON.stringify(tokens));
    } catch {
      // Ignore storage quota errors
    }
  }, [tokens]);

  const totalCount = reviews.length;
  const avgRating =
    totalCount > 0 ? reviews.reduce((sum, review) => sum + review.rating, 0) / totalCount : 0;
  const displayRating = hoveredRating ?? rating;

  const handleSubmitReview = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(false);
    setSubmitError(null);

    const nextErrors: {name?: string; rating?: string; comment?: string} = {};
    const cleanName = name.trim().slice(0, 60);
    const cleanUniversity = university.trim().slice(0, 100);
    const cleanComment = comment.trim().slice(0, 400);

    if (cleanName.length < 2) nextErrors.name = 'يرجى كتابة اسمك.';
    if (rating < 1 || rating > 5) nextErrors.rating = 'يرجى اختيار عدد النجوم.';
    if (cleanComment.length < 5) nextErrors.comment = 'اكتب كومنتك باختصار (5 أحرف على الأقل).';

    setFormErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          name: cleanName,
          university: cleanUniversity,
          colorId,
          rating,
          comment: cleanComment,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data || !data.ok) {
        setSubmitError(
          (data && 'error' in data && typeof data.error === 'string' && data.error) ||
            'تعذر نشر التقييم حالياً. حاول مرة أخرى.'
        );
        return;
      }

      setReviews((prev) => [data.review, ...prev]);
      setTokens((prev) => ({...prev, [data.review.id]: data.deleteToken}));
      setName('');
      setUniversity('');
      setColorId('burgundy');
      setRating(5);
      setComment('');
      setFormErrors({});
      setSubmitted(true);
    } catch {
      setSubmitError('تعذر الاتصال بالخادم. تأكد من الإنترنت وحاول مرة أخرى.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    const token = tokens[reviewId];
    if (!token) return;
    try {
      const response = await fetch(`/api/reviews/${encodeURIComponent(reviewId)}`, {
        method: 'DELETE',
        headers: {'X-Review-Token': token},
      });
      if (!response.ok) return;
      setReviews((prev) => prev.filter((item) => item.id !== reviewId));
      setTokens((prev) => {
        const next = {...prev};
        delete next[reviewId];
        return next;
      });
      if (activeReplyId === reviewId) {
        setActiveReplyId(null);
        setReplyAuthor('');
        setReplyText('');
        setReplyError(null);
      }
    } catch {
      // Ignore transient network errors
    }
  };

  const toggleReplyForm = (reviewId: string) => {
    if (activeReplyId === reviewId) {
      setActiveReplyId(null);
      setReplyAuthor('');
      setReplyText('');
      setReplyError(null);
    } else {
      setActiveReplyId(reviewId);
      setReplyAuthor('');
      setReplyText('');
      setReplyError(null);
    }
  };

  const handleSubmitReply = async (event: FormEvent, reviewId: string) => {
    event.preventDefault();
    const cleanText = replyText.trim().slice(0, 300);
    const cleanAuthor = replyAuthor.trim().slice(0, 60) || 'عميل';
    if (cleanText.length < 2) {
      setReplyError('اكتب الكومنت أولاً.');
      return;
    }

    setReplySubmitting(true);
    setReplyError(null);
    try {
      const response = await fetch(`/api/reviews/${encodeURIComponent(reviewId)}/replies`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({author: cleanAuthor, text: cleanText}),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data || !data.ok) {
        setReplyError(
          (data && 'error' in data && typeof data.error === 'string' && data.error) ||
            'تعذر إرسال الكومنت حالياً.'
        );
        return;
      }

      setReviews((prev) =>
        prev.map((item) =>
          item.id === reviewId ? {...item, replies: [...item.replies, data.reply]} : item
        )
      );
      setTokens((prev) => ({...prev, [data.reply.id]: data.deleteToken}));
      setReplyAuthor('');
      setReplyText('');
    } catch {
      setReplyError('تعذر الاتصال بالخادم.');
    } finally {
      setReplySubmitting(false);
    }
  };

  const handleDeleteReply = async (reviewId: string, replyId: string) => {
    const token = tokens[replyId];
    if (!token) return;
    try {
      const response = await fetch(
        `/api/reviews/${encodeURIComponent(reviewId)}/replies/${encodeURIComponent(replyId)}`,
        {
          method: 'DELETE',
          headers: {'X-Review-Token': token},
        }
      );
      if (!response.ok) return;
      setReviews((prev) =>
        prev.map((item) =>
          item.id === reviewId
            ? {...item, replies: item.replies.filter((reply) => reply.id !== replyId)}
            : item
        )
      );
      setTokens((prev) => {
        const next = {...prev};
        delete next[replyId];
        return next;
      });
    } catch {
      // Ignore transient network errors
    }
  };

  const inputClass = (hasError?: string) =>
    `w-full min-h-[44px] px-3.5 py-2.5 text-sm text-[#111318] bg-[#FBFBFB] border rounded-md transition-colors placeholder:text-[#8A909B] focus:outline-none focus:bg-white focus:ring-2 ${
      hasError
        ? 'border-[#B91C1C] focus:border-[#B91C1C] focus:ring-[#B91C1C]/20'
        : 'border-[#D7DBE0] focus:border-[#111318] focus:ring-[#111318]/10'
    }`;

  const sortedReviews = sortOrder === 'oldest' ? [...reviews].reverse() : reviews;

  return (
    <section
      id="reviews-section"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 border-t border-[#E4E6E8] scroll-mt-16"
    >
      <button
        type="button"
        onClick={onToggleOpen}
        aria-expanded={isOpen}
        aria-controls="reviews-collapsible-panel"
        className="w-full max-w-4xl mx-auto flex items-center justify-between gap-4 bg-white border border-[#D7DBE0] hover:border-[#111318] rounded-lg px-5 sm:px-6 py-4 sm:py-5 text-right transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B1829] focus-visible:ring-offset-2"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <span className="w-10 h-10 rounded-md bg-[#F7F7F5] border border-[#E4E6E8] text-[#5B1829] inline-flex items-center justify-center shrink-0">
            <MessageSquare className="w-5 h-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#111318] leading-snug">
              التقييمات والكومنتات
              {totalCount > 0 && (
                <span className="text-sm font-semibold text-[#5A606B] mr-2 tabular-nums">
                  ({totalCount})
                </span>
              )}
            </h2>
            <p className="text-xs sm:text-sm text-[#5A606B] mt-0.5 truncate">
              {isOpen
                ? 'اضغط لإخفاء الكومنتات والتقييمات'
                : totalCount > 0
                  ? `متوسط التقييم ${avgRating.toFixed(1)} من 5 · اضغط لعرض كل الكومنتات وإضافة رأيك`
                  : 'اضغط لعرض الكومنتات والتقييمات وإضافة رأيك'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {totalCount > 0 && (
            <div className="hidden sm:flex items-center gap-0.5" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-4 h-4 ${
                    star <= Math.round(avgRating)
                      ? 'fill-[#D97706] text-[#D97706]'
                      : 'text-[#D7DBE0]'
                  }`}
                />
              ))}
            </div>
          )}
          <ChevronDown
            className={`w-5 h-5 text-[#111318] transition-transform duration-200 ${
              isOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </div>
      </button>

      {isOpen && (
        <div id="reviews-collapsible-panel" className="mt-8 flex flex-col gap-8 max-w-4xl mx-auto">
          <div className="bg-white border border-[#E4E6E8] rounded-lg p-6">
            <h3 className="font-display text-lg font-bold text-[#111318] mb-1">
              أضف تقييمك وكومنتك
            </h3>
            <p className="text-xs text-[#5A606B] mb-5">
              تقييمك يُنشر فوراً ويظهر لجميع زوار الموقع.
            </p>

            <form onSubmit={handleSubmitReview} noValidate className="flex flex-col gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-sm font-medium text-[#111318]">التقييم</span>
                  <span className="text-xs font-medium text-[#5B1829]">
                    {RATING_LABELS[displayRating] ?? ''}
                  </span>
                </div>
                <div
                  className="flex items-center gap-1.5"
                  role="radiogroup"
                  aria-label="اختر التقييم من 1 إلى 5 نجوم"
                  onMouseLeave={() => setHoveredRating(null)}
                >
                  {[1, 2, 3, 4, 5].map((value) => {
                    const active = value <= displayRating;
                    return (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={rating === value}
                        aria-label={`${value} من 5`}
                        onMouseEnter={() => setHoveredRating(value)}
                        onClick={() => {
                          setRating(value);
                          if (formErrors.rating) {
                            setFormErrors((prev) => ({...prev, rating: undefined}));
                          }
                        }}
                        className="p-1.5 rounded-md hover:bg-[#F7F7F5] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B1829]"
                      >
                        <Star
                          className={`w-6 h-6 transition-colors ${
                            active ? 'fill-[#D97706] text-[#D97706]' : 'text-[#C8CDD5]'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
                {formErrors.rating && (
                  <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                    {formErrors.rating}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="review-name"
                  className="block text-sm font-medium text-[#111318] mb-1.5"
                >
                  الاسم
                </label>
                <input
                  id="review-name"
                  type="text"
                  maxLength={60}
                  placeholder="اسمك"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    if (formErrors.name) setFormErrors((prev) => ({...prev, name: undefined}));
                    if (submitted) setSubmitted(false);
                  }}
                  aria-invalid={Boolean(formErrors.name)}
                  className={inputClass(formErrors.name)}
                />
                {formErrors.name && (
                  <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                    {formErrors.name}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="review-university"
                    className="block text-sm font-medium text-[#111318] mb-1.5"
                  >
                    الجامعة <span className="text-xs font-normal text-[#7A808B]">(اختياري)</span>
                  </label>
                  <input
                    id="review-university"
                    type="text"
                    maxLength={100}
                    list="review-university-list"
                    placeholder="اختر أو اكتب الجامعة"
                    value={university}
                    onChange={(event) => setUniversity(event.target.value)}
                    className={inputClass()}
                  />
                  <datalist id="review-university-list">
                    {EGYPT_UNIVERSITIES.map((uni) => (
                      <option key={uni} value={uni} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label
                    htmlFor="review-color"
                    className="block text-sm font-medium text-[#111318] mb-1.5"
                  >
                    اللون
                  </label>
                  <select
                    id="review-color"
                    value={colorId}
                    onChange={(event) => {
                      const val = event.target.value;
                      if (val === 'burgundy' || val === 'navy' || val === 'black') {
                        setColorId(val);
                      }
                    }}
                    className={`${inputClass()} cursor-pointer`}
                  >
                    {SCRUB_COLORS.map((color) => (
                      <option key={color.id} value={color.id}>
                        {color.nameAr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="review-comment"
                  className="block text-sm font-medium text-[#111318] mb-1.5"
                >
                  الكومنت (رأيك في الاسكرب)
                </label>
                <textarea
                  id="review-comment"
                  rows={3}
                  maxLength={400}
                  placeholder="اكتب كومنتك عن الخامة، المقاس، وجودة التقفيل..."
                  value={comment}
                  onChange={(event) => {
                    setComment(event.target.value);
                    if (formErrors.comment) {
                      setFormErrors((prev) => ({...prev, comment: undefined}));
                    }
                    if (submitted) setSubmitted(false);
                  }}
                  aria-invalid={Boolean(formErrors.comment)}
                  className={`${inputClass(formErrors.comment)} resize-none`}
                />
                <div className="mt-1 flex items-center justify-between gap-2">
                  {formErrors.comment ? (
                    <p
                      className="text-xs text-[#B91C1C] inline-flex items-center gap-1"
                      role="alert"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{formErrors.comment}</span>
                    </p>
                  ) : (
                    <span />
                  )}
                  <span className="text-xs text-[#7A808B] tabular-nums">{comment.length}/400</span>
                </div>
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 p-3 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              {submitted && (
                <div
                  role="status"
                  className="flex items-center gap-2 p-3 rounded-md bg-[#F0FDF4] border border-[#BBF7D0] text-sm text-[#166534]"
                >
                  <Check className="w-4 h-4 shrink-0" />
                  <span>شكراً لك، تم نشر تقييمك لجميع الزوار.</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[46px] px-5 py-2.5 inline-flex items-center justify-center gap-2 text-sm font-bold text-white bg-[#111318] hover:bg-[#5B1829] disabled:opacity-65 disabled:cursor-not-allowed transition-colors rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B1829] focus-visible:ring-offset-2"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>جاري النشر...</span>
                  </>
                ) : (
                  <span>نشر التقييم</span>
                )}
              </button>
            </form>
          </div>

          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between gap-3 border-b border-[#E4E6E8] pb-3">
              <h3 className="font-display text-lg sm:text-xl font-bold text-[#111318]">
                الكومنتات والتقييمات
                {totalCount > 0 && (
                  <span className="text-sm font-semibold text-[#5A606B] mr-2 tabular-nums">
                    ({totalCount})
                  </span>
                )}
              </h3>

              {totalCount > 1 && (
                <div className="inline-flex items-center gap-1 p-1 bg-[#EFEFED] rounded-lg">
                  <button
                    type="button"
                    onClick={() => setSortOrder('oldest')}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      sortOrder === 'oldest'
                        ? 'bg-white text-[#111318] shadow-sm'
                        : 'text-[#5A606B] hover:text-[#111318]'
                    }`}
                  >
                    من الأول للأخير
                  </button>
                  <button
                    type="button"
                    onClick={() => setSortOrder('newest')}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      sortOrder === 'newest'
                        ? 'bg-white text-[#111318] shadow-sm'
                        : 'text-[#5A606B] hover:text-[#111318]'
                    }`}
                  >
                    الأحدث أولاً
                  </button>
                </div>
              )}
            </div>

            {totalCount > 0 && (
              <div className="bg-white border border-[#E4E6E8] rounded-lg p-5 sm:p-6">
                <div className="flex flex-col gap-2">
                  {[5, 4, 3, 2, 1].map((starValue) => {
                    const count = reviews.filter((item) => item.rating === starValue).length;
                    const percent = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
                    return (
                      <div
                        key={starValue}
                        className="grid grid-cols-[54px_1fr_36px] items-center gap-3 text-xs tabular-nums"
                      >
                        <span className="inline-flex items-center gap-1 text-[#111318] font-medium">
                          <span>{starValue}</span>
                          <Star className="w-3.5 h-3.5 fill-[#D97706] text-[#D97706]" />
                        </span>
                        <div className="h-2 rounded-full bg-[#EFEFED] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#D97706] transition-all"
                            style={{width: `${percent}%`}}
                          />
                        </div>
                        <span className="text-[#5A606B] text-left">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {loading ? (
              <div className="bg-white border border-[#E4E6E8] rounded-lg p-10 text-center flex flex-col items-center justify-center gap-2.5 min-h-[260px]">
                <Loader2 className="w-6 h-6 animate-spin text-[#5B1829]" />
                <p className="text-sm text-[#5A606B]">جاري تحميل آراء العملاء...</p>
              </div>
            ) : loadError ? (
              <div className="bg-white border border-[#FECACA] rounded-lg p-8 text-center flex flex-col items-center justify-center gap-3 min-h-[220px]">
                <AlertCircle className="w-6 h-6 text-[#B91C1C]" />
                <p className="text-sm text-[#991B1B]">{loadError}</p>
                <button
                  type="button"
                  onClick={() => void fetchReviews()}
                  className="px-4 py-2 text-xs font-bold text-[#111318] bg-[#F7F7F5] hover:bg-[#E9E9E6] border border-[#E4E6E8] rounded-md cursor-pointer"
                >
                  إعادة المحاولة
                </button>
              </div>
            ) : totalCount === 0 ? (
              <div className="bg-white border border-dashed border-[#D7DBE0] rounded-lg p-10 text-center flex flex-col items-center justify-center gap-2.5 min-h-[260px]">
                <div className="flex items-center gap-1 text-[#D7DBE0]" aria-hidden="true">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="w-6 h-6" />
                  ))}
                </div>
                <h3 className="font-display text-lg font-bold text-[#111318]">
                  كن أول من يقيّم {STORE_CONFIG.brandName}
                </h3>
                <p className="text-sm text-[#5A606B] max-w-sm leading-relaxed">
                  لا توجد كومنتات منشورة بعد. اكتب رأيك في الخانة اللي فوق ليظهر هنا ككومنت لجميع زوار الموقع.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {sortedReviews.map((review) => {
                  const color =
                    SCRUB_COLORS.find((entry) => entry.id === review.colorId) ?? SCRUB_COLORS[0];
                  const canDelete = Boolean(tokens[review.id]);
                  const initial = review.name.trim().charAt(0) || 'ع';

                  return (
                    <article
                      key={review.id}
                      className="bg-white border border-[#E4E6E8] rounded-lg p-5 flex flex-col gap-3"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            aria-hidden="true"
                            className="w-10 h-10 rounded-full bg-[#5B1829]/10 text-[#5B1829] font-display font-bold text-base inline-flex items-center justify-center shrink-0"
                          >
                            {initial}
                          </span>
                          <div className="flex flex-col gap-0.5 min-w-0">
                            <h3 className="font-display text-base font-bold text-[#111318] truncate">
                              {review.name}
                            </h3>
                            <p className="text-xs text-[#5A606B] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                              {review.university && (
                                <>
                                  <span>{review.university}</span>
                                  <span aria-hidden="true">·</span>
                                </>
                              )}
                              <span className="inline-flex items-center gap-1.5">
                                <span
                                  aria-hidden="true"
                                  className="w-2.5 h-2.5 rounded-full ring-1 ring-black/15"
                                  style={{backgroundColor: color.hex}}
                                />
                                <span>{color.nameAr}</span>
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{formatArabicDate(review.createdAt)}</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div
                            className="flex items-center gap-0.5"
                            aria-label={`تقييم ${review.rating} من 5`}
                          >
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-4 h-4 ${
                                  star <= review.rating
                                    ? 'fill-[#D97706] text-[#D97706]'
                                    : 'text-[#D7DBE0]'
                                }`}
                              />
                            ))}
                          </div>
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => void handleDeleteReview(review.id)}
                              aria-label="حذف التقييم"
                              title="حذف التقييم"
                              className="p-1.5 text-[#7A808B] hover:text-[#B91C1C] transition-colors rounded cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B1829]"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      <p className="text-sm text-[#1F242D] leading-relaxed whitespace-pre-line">
                        {review.comment}
                      </p>

                      <div className="pt-2 border-t border-[#EFEFED] flex flex-col gap-3">
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => toggleReplyForm(review.id)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A606B] hover:text-[#111318] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B1829] rounded"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>
                              {activeReplyId === review.id ? 'إخفاء خانة الكومنت' : 'إضافة كومنت'}
                              {review.replies.length > 0 ? ` (${review.replies.length})` : ''}
                            </span>
                          </button>
                        </div>

                        {review.replies.length > 0 && (
                          <div className="flex flex-col gap-2 pr-3 border-r-2 border-[#E4E6E8]">
                            {review.replies.map((reply) => {
                              const canDeleteReply = Boolean(tokens[reply.id]);
                              return (
                                <div
                                  key={reply.id}
                                  className="bg-[#F7F7F5] rounded-md px-3 py-2 flex items-start justify-between gap-2"
                                >
                                  <div className="min-w-0 flex flex-col gap-0.5">
                                    <div className="flex flex-wrap items-center gap-x-2 text-xs">
                                      <span className="font-bold text-[#111318]">
                                        {reply.author}
                                      </span>
                                      <span className="text-[#7A808B]">
                                        {formatArabicDate(reply.createdAt)}
                                      </span>
                                    </div>
                                    <p className="text-xs sm:text-sm text-[#1F242D] leading-relaxed whitespace-pre-line">
                                      {reply.text}
                                    </p>
                                  </div>
                                  {canDeleteReply && (
                                    <button
                                      type="button"
                                      onClick={() => void handleDeleteReply(review.id, reply.id)}
                                      aria-label="حذف الكومنت"
                                      className="p-1 text-[#7A808B] hover:text-[#B91C1C] transition-colors cursor-pointer shrink-0"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {activeReplyId === review.id && (
                          <form
                            onSubmit={(event) => void handleSubmitReply(event, review.id)}
                            className="flex flex-col gap-2.5 bg-[#FBFBFB] border border-[#E4E6E8] rounded-md p-3"
                          >
                            <input
                              type="text"
                              maxLength={60}
                              placeholder="اسمك (اختياري)"
                              value={replyAuthor}
                              onChange={(event) => setReplyAuthor(event.target.value)}
                              className="w-full min-h-[40px] px-3 py-2 text-xs sm:text-sm text-[#111318] bg-white border border-[#D7DBE0] rounded-md placeholder:text-[#8A909B] focus:outline-none focus:border-[#111318]"
                            />
                            <div className="flex items-start gap-2">
                              <input
                                type="text"
                                maxLength={300}
                                placeholder="اكتب كومنتك هنا..."
                                value={replyText}
                                onChange={(event) => {
                                  setReplyText(event.target.value);
                                  if (replyError) setReplyError(null);
                                }}
                                className="flex-1 min-h-[40px] px-3 py-2 text-xs sm:text-sm text-[#111318] bg-white border border-[#D7DBE0] rounded-md placeholder:text-[#8A909B] focus:outline-none focus:border-[#111318]"
                              />
                              <button
                                type="submit"
                                disabled={replySubmitting}
                                aria-label="إرسال الكومنت"
                                className="min-h-[40px] px-3.5 inline-flex items-center justify-center gap-1.5 text-xs font-bold text-white bg-[#111318] hover:bg-[#5B1829] disabled:opacity-65 transition-colors rounded-md cursor-pointer shrink-0"
                              >
                                {replySubmitting ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <>
                                    <Send className="w-3.5 h-3.5" />
                                    <span>إرسال</span>
                                  </>
                                )}
                              </button>
                            </div>
                            {replyError && (
                              <p className="text-xs text-[#B91C1C]" role="alert">
                                {replyError}
                              </p>
                            )}
                          </form>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

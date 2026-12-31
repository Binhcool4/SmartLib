import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { bookApi } from '../../api/bookApi';
import { getErrorMessage } from '../../api/axiosClient';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/formatDate';

function StarDisplay({ rating, size = 'text-base' }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-tertiary" aria-label={`${rating} trên 5 sao`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={`material-symbols-outlined ${size} ${star <= Math.round(rating) ? 'filled' : 'opacity-30'}`}
          aria-hidden="true"
        >
          star
        </span>
      ))}
    </span>
  );
}

export default function ReviewSection({ bookId, onReviewCreated }) {
  const { user, isReader } = useAuth();
  const [data, setData] = useState({ averageRating: null, totalReviews: 0, reviews: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formMessage, setFormMessage] = useState('');
  const [formError, setFormError] = useState('');

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await bookApi.getReviews(bookId);
      setData(res.data?.data || { averageRating: null, totalReviews: 0, reviews: [] });
    } catch (err) {
      setError(getErrorMessage(err, 'Không thể tải danh sách đánh giá.'));
    } finally {
      setLoading(false);
    }
  }, [bookId]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const hasAlreadyReviewed = Boolean(
    user && data.reviews.some((r) => r.userId === user.id)
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormMessage('');
    setFormError('');
    try {
      await bookApi.createReview(bookId, {
        rating,
        comment: comment.trim() || null,
      });
      setComment('');
      setRating(5);
      setFormMessage('Cảm ơn bạn đã gửi đánh giá cho đầu sách này!');
      await loadReviews();
      if (onReviewCreated) onReviewCreated();
    } catch (err) {
      setFormError(getErrorMessage(err, 'Không thể gửi đánh giá lúc này.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="flex flex-col gap-6 rounded-lg border border-outline-variant bg-surface-lowest p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant/60 pb-4">
        <div>
          <h2 className="font-headline text-2xl font-semibold text-on-surface">
            Đánh giá &amp; Nhận xét
          </h2>
          <p className="mt-0.5 text-sm text-on-surface-variant">
            Chỉ độc giả đã từng mượn đầu sách này mới có thể gửi 1 đánh giá.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-md border border-outline-variant/70 bg-surface-low px-4 py-2">
          <span className="font-headline text-2xl font-bold text-on-surface tabular-nums">
            {data.averageRating != null ? data.averageRating.toFixed(1) : '—'}
          </span>
          <div className="flex flex-col">
            <StarDisplay rating={data.averageRating ?? 0} size="text-base" />
            <span className="text-xs text-on-surface-variant tabular-nums">
              {data.totalReviews} đánh giá
            </span>
          </div>
        </div>
      </div>

      {/* Review Form */}
      {!user ? (
        <div className="rounded-md border border-outline-variant/70 bg-surface-low px-4 py-3 text-sm text-on-surface-variant">
          <Link to="/login" className="font-semibold text-primary hover:underline">
            Đăng nhập
          </Link>{' '}
          bằng tài khoản Độc giả để gửi đánh giá sau khi mượn sách.
        </div>
      ) : isReader && !hasAlreadyReviewed ? (
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 rounded-md border border-outline-variant/80 bg-surface-low/50 p-4 md:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-on-surface">Chọn mức đánh giá của bạn:</span>
            <div className="inline-flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = (hoverRating || rating) >= star;
                return (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                    aria-label={`Chọn ${star} sao`}
                    className="rounded p-0.5 text-tertiary transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <span
                      className={`material-symbols-outlined text-2xl ${active ? 'filled' : 'opacity-30'}`}
                      aria-hidden="true"
                    >
                      star
                    </span>
                  </button>
                );
              })}
              <span className="ml-2 font-mono text-sm font-semibold text-on-surface tabular-nums">
                {rating}/5 sao
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <textarea
              rows={3}
              maxLength={1000}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Chia sẻ cảm nhận của bạn về nội dung cuốn sách (không bắt buộc, tối đa 1.000 ký tự)..."
              className="w-full rounded border border-outline-variant bg-surface-lowest px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <span className="self-end font-mono text-[11px] text-on-surface-variant tabular-nums">
              {comment.length}/1000
            </span>
          </div>

          {formMessage && (
            <div className="rounded border border-success/30 bg-success-container px-3.5 py-2 text-sm font-medium text-on-success-container">
              {formMessage}
            </div>
          )}
          {formError && (
            <div className="rounded border border-error/30 bg-error-container px-3.5 py-2 text-sm text-on-error-container">
              {formError}
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded bg-primary px-5 py-2 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">send</span>
              {submitting ? 'Đang gửi...' : 'Gửi đánh giá'}
            </button>
          </div>
        </form>
      ) : hasAlreadyReviewed ? (
        <div className="rounded-md border border-success/30 bg-success-container/60 px-4 py-3 text-sm font-medium text-on-success-container">
          Bạn đã gửi đánh giá cho đầu sách này. Cảm ơn đóng góp của bạn!
        </div>
      ) : null}

      {/* Review List */}
      {error && (
        <div className="rounded border border-error/30 bg-error-container px-4 py-3 text-sm text-on-error-container">
          {error}
        </div>
      )}

      {loading ? (
        <p className="py-4 text-sm text-on-surface-variant">Đang tải đánh giá...</p>
      ) : data.reviews.length === 0 ? (
        <p className="py-6 text-center text-sm text-on-surface-variant">
          Chưa có đánh giá nào cho đầu sách này.
        </p>
      ) : (
        <div className="divide-y divide-outline-variant/60">
          {data.reviews.map((rev) => (
            <article key={rev.id} className="flex flex-col gap-2 py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface-container text-xs font-bold text-primary">
                    {(rev.userFullName || 'Đ')[0].toUpperCase()}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-on-surface">{rev.userFullName}</p>
                    <p className="font-mono text-[11px] text-on-surface-variant tabular-nums">
                      {formatDate(rev.createdAt)}
                    </p>
                  </div>
                </div>
                <StarDisplay rating={rev.rating} size="text-base" />
              </div>
              {rev.comment && (
                <p className="pl-10 text-sm leading-relaxed text-on-surface-variant">
                  {rev.comment}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

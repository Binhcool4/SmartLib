import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { bookApi } from '../../api/bookApi';
import { loanApi } from '../../api/loanApi';
import { getErrorMessage } from '../../api/axiosClient';
import { useAuth } from '../../context/AuthContext';
import Loading from '../../components/common/Loading';
import ReviewSection from '../../components/book/ReviewSection';
import { formatDate } from '../../utils/formatDate';

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isStaff } = useAuth();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [borrowing, setBorrowing] = useState(false);
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');

  const loadBook = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await bookApi.getById(id);
      setBook(res.data?.data || null);
    } catch (err) {
      setError(getErrorMessage(err, 'Không tìm thấy thông tin đầu sách.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadBook();
  }, [loadBook]);

  const handleBorrow = async () => {
    if (!user) {
      navigate('/login', { state: { from: { pathname: `/books/${id}` } } });
      return;
    }
    setBorrowing(true);
    setActionMessage('');
    setActionError('');
    try {
      const res = await loanApi.borrow(book.id);
      const created = res.data?.data;
      setActionMessage(
        `Đã tạo phiếu mượn thành công. Hạn trả sách: ${formatDate(created?.dueAt)}.`
      );
      await loadBook();
    } catch (err) {
      setActionError(getErrorMessage(err, 'Không thể mượn sách lúc này.'));
    } finally {
      setBorrowing(false);
    }
  };

  const handleReserve = async () => {
    if (!user) {
      navigate('/login', { state: { from: { pathname: `/books/${id}` } } });
      return;
    }
    setBorrowing(true);
    setActionMessage('');
    setActionError('');
    try {
      const res = await loanApi.createReservation(book.id);
      const created = res.data?.data;
      setActionMessage(
        `Đã đặt trước giữ chỗ thành công! Vị trí hàng đợi của bạn: #${created?.queuePosition}.`
      );
    } catch (err) {
      setActionError(getErrorMessage(err, 'Không thể đặt trước đầu sách này.'));
    } finally {
      setBorrowing(false);
    }
  };

  if (loading) return <Loading label="Đang tải chi tiết đầu sách..." />;

  if (error || !book) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="font-headline text-xl font-semibold text-on-surface">
          {error || 'Không tìm thấy đầu sách'}
        </p>
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-2 rounded bg-primary px-4 py-2 text-sm font-semibold text-on-primary"
        >
          ← Quay lại Khám phá
        </Link>
      </div>
    );
  }

  const isAvailable = book.availableCopies > 0;
  const tagList = book.tags
    ? book.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 md:px-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-on-surface-variant">
        <Link to="/" className="hover:text-primary hover:underline">
          Khám phá
        </Link>
        <span>/</span>
        <span className="truncate font-medium text-on-surface">{book.title}</span>
      </nav>

      <div className="grid grid-cols-1 gap-8 rounded-lg border border-outline-variant bg-surface-lowest p-6 md:grid-cols-12 md:p-8">
        {/* Cover Column */}
        <div className="md:col-span-4 lg:col-span-3">
          <div className="overflow-hidden rounded-md border border-outline-variant bg-surface-low">
            {book.coverUrl ? (
              <img src={book.coverUrl} alt={book.title} className="aspect-[3/4] w-full object-cover" />
            ) : (
              <div className="flex aspect-[3/4] w-full flex-col justify-between bg-gradient-to-br from-[#004369] to-[#005B8D] p-6 text-white">
                <span className="font-mono text-xs opacity-80">
                  {book.isbn ? `ISBN ${book.isbn}` : 'SMARTLIB'}
                </span>
                <div>
                  <p className="font-headline text-xl font-semibold leading-snug">{book.title}</p>
                  <p className="mt-2 text-sm opacity-90">{book.author}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Detail Column */}
        <div className="flex flex-col gap-5 md:col-span-8 lg:col-span-9">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-surface-container px-3 py-1 text-xs font-semibold text-secondary">
              {book.categoryName || 'Chưa phân loại'}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                isAvailable
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-error-container text-on-error-container'
              }`}
            >
              <span className="material-symbols-outlined text-sm" aria-hidden="true">
                {isAvailable ? 'check_circle' : 'cancel'}
              </span>
              {isAvailable ? 'Còn sách' : 'Hết sách'}
            </span>
            {book.averageRating != null && (
              <span className="inline-flex items-center gap-1 text-sm font-semibold text-tertiary tabular-nums">
                <span className="material-symbols-outlined filled text-base" aria-hidden="true">star</span>
                {book.averageRating} ({book.reviewCount} đánh giá)
              </span>
            )}
          </div>

          <div>
            <h1 className="font-headline text-3xl font-bold leading-tight text-on-surface">
              {book.title}
            </h1>
            <p className="mt-1.5 text-base font-medium text-on-surface-variant">
              Tác giả: <span className="text-on-surface">{book.author}</span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 rounded-md border border-outline-variant/70 bg-surface-low p-4 sm:grid-cols-3">
            <div>
              <p className="text-xs font-semibold text-on-surface-variant">Số lượng sẵn có</p>
              <p className="mt-0.5 font-mono text-base font-semibold text-on-surface tabular-nums">
                {book.availableCopies} / {book.totalCopies} cuốn
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-on-surface-variant">Mã ISBN</p>
              <p className="mt-0.5 font-mono text-sm font-medium text-on-surface tabular-nums">
                {book.isbn || 'Đang cập nhật'}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-on-surface-variant">Thời hạn mượn mặc định</p>
              <p className="mt-0.5 text-sm font-semibold text-on-surface">14 ngày</p>
            </div>
          </div>

          <div>
            <h2 className="font-headline text-lg font-semibold text-on-surface">Mô tả nội dung</h2>
            <p className="mt-2 max-w-prose text-sm leading-relaxed text-on-surface-variant">
              {book.description || 'Chưa có mô tả chi tiết cho đầu sách này.'}
            </p>
          </div>

          {tagList.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {tagList.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-outline-variant bg-surface px-3 py-1 text-xs font-medium text-on-surface-variant"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {actionMessage && (
            <div className="rounded border border-success/30 bg-success-container px-4 py-3 text-sm font-medium text-on-success-container">
              {actionMessage}{' '}
              <Link to="/my-loans" className="font-semibold underline">
                Xem Phiếu mượn của tôi
              </Link>
            </div>
          )}
          {actionError && (
            <div className="rounded border border-error/30 bg-error-container px-4 py-3 text-sm text-on-error-container">
              {actionError}
            </div>
          )}

          {isStaff && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-primary/25 bg-surface-low px-4 py-3 text-sm text-on-surface-variant">
              <div className="flex items-start gap-2.5">
                <span className="material-symbols-outlined mt-0.5 text-lg text-primary" aria-hidden="true">info</span>
                <span>
                  Tài khoản <strong className="text-on-surface">Thủ thư / Quản trị viên</strong> không sử dụng chức năng tự mượn sách.
                  Bạn có thể lập phiếu mượn hộ độc giả hoặc cập nhật thông tin đầu sách tại khu vực nghiệp vụ.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to="/admin/loans"
                  className="rounded border border-primary/40 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-surface-container"
                >
                  Lập phiếu tại quầy
                </Link>
                <Link
                  to="/admin/books"
                  className="rounded border border-outline-variant px-3 py-1.5 text-xs font-semibold text-on-surface transition-colors hover:border-primary hover:text-primary"
                >
                  Quản lý sách
                </Link>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {!isStaff && (
              isAvailable ? (
                <button
                  type="button"
                  disabled={borrowing}
                  onClick={handleBorrow}
                  className="inline-flex items-center gap-2 rounded bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">library_add</span>
                  {borrowing ? 'Đang tạo phiếu mượn...' : 'Đặt mượn sách'}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={borrowing}
                  onClick={handleReserve}
                  className="inline-flex items-center gap-2 rounded bg-secondary px-6 py-2.5 text-sm font-semibold text-on-secondary transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">bookmark_add</span>
                  {borrowing ? 'Đang xếp hàng...' : 'Đặt trước giữ chỗ'}
                </button>
              )
            )}

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded border border-outline-variant bg-surface-lowest px-4 py-2.5 text-sm font-semibold text-on-surface transition-colors hover:border-primary hover:text-primary"
            >
              Quay lại danh sách
            </Link>
          </div>
        </div>
      </div>

      <ReviewSection bookId={book.id} onReviewCreated={loadBook} />
    </div>
  );
}

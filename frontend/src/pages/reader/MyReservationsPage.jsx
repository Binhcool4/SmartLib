import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { loanApi } from '../../api/loanApi';
import { getErrorMessage } from '../../api/axiosClient';
import { formatDate } from '../../utils/formatDate';
import Loading from '../../components/common/Loading';

const STATUS_META = {
  WAITING: { label: 'Đang chờ (FIFO)', className: 'bg-amber-100 text-tertiary' },
  READY_FOR_PICKUP: { label: 'Sẵn sàng nhận', className: 'bg-success-container text-on-success-container' },
  CANCELLED: { label: 'Đã hủy', className: 'bg-surface-highest text-on-surface-variant' },
  FULFILLED: { label: 'Đã nhận sách', className: 'bg-surface-container text-primary' },
};

export default function MyReservationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const loadReservations = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await loanApi.getMyReservations();
      setItems(res.data?.data || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Không thể tải danh sách đặt trước.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReservations();
  }, [loadReservations]);

  const handleCancel = async (item) => {
    setCancellingId(item.id);
    setError('');
    try {
      await loanApi.cancelReservation(item.id);
      setToast(`Đã hủy đặt trước cuốn "${item.bookTitle}".`);
      setTimeout(() => setToast(''), 3500);
      await loadReservations();
    } catch (err) {
      setError(getErrorMessage(err, 'Không thể hủy đặt trước.'));
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8 md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-3xl font-bold text-on-surface">
            Đặt trước giữ chỗ của tôi
          </h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            Theo dõi thứ tự hàng đợi FIFO khi đầu sách hết bản sao sẵn có trên kệ.
          </p>
        </div>
        <Link
          to="/"
          className="rounded border border-outline-variant bg-surface-lowest px-4 py-2 text-sm font-semibold text-on-surface transition-colors hover:border-primary hover:text-primary"
        >
          ← Khám phá sách
        </Link>
      </div>

      {toast && (
        <div className="rounded border border-success/30 bg-success-container px-4 py-2.5 text-sm font-medium text-on-success-container">
          {toast}
        </div>
      )}
      {error && (
        <div className="rounded border border-error/30 bg-error-container px-4 py-2.5 text-sm text-on-error-container">
          {error}
        </div>
      )}

      {loading ? (
        <Loading label="Đang tải danh sách đặt trước..." />
      ) : items.length === 0 ? (
        <div className="rounded-lg border border-outline-variant bg-surface-lowest px-6 py-16 text-center">
          <span className="material-symbols-outlined text-4xl text-on-surface-variant" aria-hidden="true">
            bookmark_added
          </span>
          <p className="mt-3 font-headline text-lg font-semibold text-on-surface">
            Bạn chưa có yêu cầu đặt trước nào
          </p>
          <p className="mt-1 text-sm text-on-surface-variant">
            Khi một đầu sách hiển thị "Hết sách", bạn có thể bấm "Đặt trước giữ chỗ" để xếp hàng.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((item) => {
            const meta = STATUS_META[item.status] || {
              label: item.status,
              className: 'bg-surface-container text-on-surface',
            };
            const canCancel = item.status === 'WAITING' || item.status === 'READY_FOR_PICKUP';

            return (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-outline-variant bg-surface-lowest p-4 shadow-card"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-md bg-surface-container text-primary">
                    <span className="text-[10px] font-semibold uppercase">Hàng</span>
                    <span className="font-mono text-base font-bold tabular-nums">
                      #{item.queuePosition}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <Link
                      to={`/books/${item.bookId}`}
                      className="font-headline text-base font-semibold text-on-surface hover:text-primary"
                    >
                      {item.bookTitle}
                    </Link>
                    <p className="text-xs text-on-surface-variant">
                      {item.bookAuthor} · Đặt ngày {formatDate(item.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${meta.className}`}>
                    {meta.label}
                  </span>
                  {canCancel && (
                    <button
                      type="button"
                      disabled={cancellingId === item.id}
                      onClick={() => handleCancel(item)}
                      className="rounded border border-error/40 px-3 py-1.5 text-xs font-semibold text-error transition-colors hover:bg-error-container/50 disabled:opacity-50"
                    >
                      {cancellingId === item.id ? 'Đang hủy...' : 'Hủy đặt trước'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

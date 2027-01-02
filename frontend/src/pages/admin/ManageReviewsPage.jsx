import { useCallback, useEffect, useState } from 'react';
import { bookApi } from '../../api/bookApi';
import { getErrorMessage } from '../../api/axiosClient';
import { formatDate } from '../../utils/formatDate';
import Loading from '../../components/common/Loading';
import Pagination from '../../components/common/Pagination';

export default function ManageReviewsPage() {
  const [reviewsPage, setReviewsPage] = useState({
    content: [],
    totalElements: 0,
    totalPages: 0,
    number: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [keyword, setKeyword] = useState('');
  const [appliedKeyword, setAppliedKeyword] = useState('');
  const [rating, setRating] = useState('');
  const [visible, setVisible] = useState('');
  const [page, setPage] = useState(0);
  const [updatingId, setUpdatingId] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await bookApi.listAdminReviews({
        keyword: appliedKeyword || undefined,
        rating: rating ? Number(rating) : undefined,
        visible: visible === '' ? undefined : visible === 'true',
        page,
        size: 15,
      });
      setReviewsPage(
        res.data?.data || { content: [], totalElements: 0, totalPages: 0, number: 0 }
      );
    } catch (err) {
      setError(getErrorMessage(err, 'Không thể tải danh sách đánh giá.'));
    } finally {
      setLoading(false);
    }
  }, [appliedKeyword, rating, visible, page]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleToggleVisibility = async (rev) => {
    setUpdatingId(rev.id);
    setError('');
    try {
      await bookApi.updateReviewVisibility(rev.id, !rev.visible);
      showToast(
        !rev.visible
          ? 'Đã hiển thị lại bình luận và cập nhật điểm trung bình.'
          : 'Đã ẩn bình luận vi phạm và tính lại điểm trung bình.'
      );
      await fetchReviews();
    } catch (err) {
      setError(getErrorMessage(err, 'Không thể cập nhật trạng thái hiển thị.'));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 md:px-8">
      <div>
        <h1 className="font-headline text-3xl font-bold text-on-surface">
          Kiểm duyệt đánh giá
        </h1>
        <p className="mt-1 text-sm text-on-surface-variant">
          Rà soát nhận xét của độc giả, ẩn hoặc hiển thị lại bình luận vi phạm mà không ảnh hưởng lịch sử mượn trả.
        </p>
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

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setPage(0);
          setAppliedKeyword(keyword.trim());
        }}
        className="grid grid-cols-1 gap-3 rounded-md border border-outline-variant bg-surface-lowest p-4 md:grid-cols-12"
      >
        <input
          type="search"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Tìm theo tên sách, độc giả hoặc nội dung bình luận..."
          className="rounded border border-outline-variant bg-surface px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none md:col-span-5"
        />
        <select
          value={rating}
          onChange={(e) => {
            setPage(0);
            setRating(e.target.value);
          }}
          className="rounded border border-outline-variant bg-surface px-3 py-2 text-sm text-on-surface md:col-span-3"
        >
          <option value="">Tất cả số sao</option>
          {[5, 4, 3, 2, 1].map((s) => (
            <option key={s} value={s}>
              {s} sao
            </option>
          ))}
        </select>
        <select
          value={visible}
          onChange={(e) => {
            setPage(0);
            setVisible(e.target.value);
          }}
          className="rounded border border-outline-variant bg-surface px-3 py-2 text-sm text-on-surface md:col-span-2"
        >
          <option value="">Mọi trạng thái</option>
          <option value="true">Đang hiển thị</option>
          <option value="false">Đã ẩn</option>
        </select>
        <button
          type="submit"
          className="rounded bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:bg-primary-container md:col-span-2"
        >
          Lọc dữ liệu
        </button>
      </form>

      {loading ? (
        <Loading />
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-outline-variant bg-surface-lowest">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-outline-variant bg-surface-low text-xs font-semibold text-on-surface-variant">
                <tr>
                  <th className="px-4 py-3">Đầu sách</th>
                  <th className="px-4 py-3">Độc giả</th>
                  <th className="px-4 py-3">Số sao</th>
                  <th className="px-4 py-3">Nội dung nhận xét</th>
                  <th className="px-4 py-3">Ngày gửi</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/60">
                {reviewsPage.content.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-on-surface-variant">
                      Chưa có đánh giá nào khớp điều kiện lọc.
                    </td>
                  </tr>
                ) : (
                  reviewsPage.content.map((rev) => (
                    <tr key={rev.id} className="hover:bg-surface-low/50">
                      <td className="px-4 py-3 font-semibold text-on-surface">{rev.bookTitle}</td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-on-surface">{rev.userFullName}</p>
                        <p className="text-xs text-on-surface-variant">{rev.userEmail}</p>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-tertiary tabular-nums">
                        {rev.rating}/5 ★
                      </td>
                      <td className="max-w-xs px-4 py-3 text-xs text-on-surface-variant">
                        {rev.comment || <span className="italic">Không có bình luận</span>}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-on-surface-variant">
                        {formatDate(rev.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            rev.visible
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-surface-highest text-on-surface-variant'
                          }`}
                        >
                          {rev.visible ? 'Hiển thị' : 'Đã ẩn'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          disabled={updatingId === rev.id}
                          onClick={() => handleToggleVisibility(rev)}
                          className={`rounded border px-3 py-1 text-xs font-semibold transition-colors disabled:opacity-50 ${
                            rev.visible
                              ? 'border-error/40 text-error hover:bg-error-container/50'
                              : 'border-success/40 text-success hover:bg-success-container/50'
                          }`}
                        >
                          {updatingId === rev.id
                            ? 'Đang xử lý...'
                            : rev.visible
                              ? 'Ẩn bình luận'
                              : 'Hiện lại'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <Pagination
            page={reviewsPage.number}
            totalPages={reviewsPage.totalPages}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}

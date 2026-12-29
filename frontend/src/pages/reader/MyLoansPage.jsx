import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { loanApi } from '../../api/loanApi';
import { getErrorMessage } from '../../api/axiosClient';
import { formatDate } from '../../utils/formatDate';
import { LOAN_STATUS_META } from '../../utils/constants';
import Loading from '../../components/common/Loading';
import Pagination from '../../components/common/Pagination';

function getDaysRemaining(dueAt) {
  if (!dueAt) return null;
  const diffMs = new Date(dueAt).getTime() - Date.now();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export default function MyLoansPage() {
  const [loansPage, setLoansPage] = useState({ content: [], totalPages: 0, number: 0 });
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchLoans = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await loanApi.getMyLoans({ status: status || undefined, page, size: 10 });
      setLoansPage(res.data?.data || { content: [], totalPages: 0, number: 0 });
    } catch (err) {
      setError(getErrorMessage(err, 'Không thể tải danh sách phiếu mượn.'));
    } finally {
      setLoading(false);
    }
  }, [status, page]);

  useEffect(() => {
    fetchLoans();
  }, [fetchLoans]);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 md:px-8">
      <div>
        <h1 className="font-headline text-3xl font-bold text-on-surface">Phiếu mượn của tôi</h1>
        <p className="mt-1 text-sm text-on-surface-variant">
          Theo dõi lịch sử mượn sách, hạn trả và cảnh báo sắp/quá hạn cho từng phiếu mượn.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { value: '', label: 'Tất cả' },
          { value: 'BORROWED', label: 'Đang mượn' },
          { value: 'OVERDUE', label: 'Quá hạn' },
          { value: 'RETURNED', label: 'Đã trả' },
        ].map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => {
              setPage(0);
              setStatus(tab.value);
            }}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
              status === tab.value
                ? 'bg-primary text-on-primary'
                : 'border border-outline-variant bg-surface-lowest text-on-surface-variant hover:border-primary hover:text-primary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded bg-error-container px-4 py-3 text-sm text-on-error-container">{error}</div>
      )}

      {loading ? (
        <Loading />
      ) : loansPage.content.length === 0 ? (
        <div className="rounded-lg border border-outline-variant bg-surface-lowest px-6 py-14 text-center">
          <p className="font-headline text-lg font-semibold text-on-surface">Chưa có phiếu mượn nào</p>
          <p className="mt-1 text-sm text-on-surface-variant">
            Khám phá kho sách và đặt mượn cuốn sách bạn quan tâm.
          </p>
          <Link
            to="/"
            className="mt-4 inline-flex rounded bg-primary px-4 py-2 text-sm font-semibold text-on-primary"
          >
            Khám phá sách ngay
          </Link>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-outline-variant bg-surface-lowest">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-outline-variant bg-surface-low text-xs font-semibold text-on-surface-variant">
                <tr>
                  <th className="px-4 py-3">Đầu sách</th>
                  <th className="px-4 py-3">Ngày mượn</th>
                  <th className="px-4 py-3">Hạn trả</th>
                  <th className="px-4 py-3">Ngày trả</th>
                  <th className="px-4 py-3">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/60">
                {loansPage.content.map((loan) => {
                  const meta = LOAN_STATUS_META[loan.status] || {
                    label: loan.status,
                    className: 'bg-surface-container text-on-surface',
                  };
                  const daysLeft = getDaysRemaining(loan.dueAt);
                  const isDueSoon = loan.status === 'BORROWED' && daysLeft !== null && daysLeft >= 0 && daysLeft <= 2;

                  return (
                    <tr key={loan.id} className="hover:bg-surface-low/50">
                      <td className="px-4 py-3">
                        <Link
                          to={`/books/${loan.bookId}`}
                          className="font-semibold text-on-surface hover:text-primary hover:underline"
                        >
                          {loan.bookTitle}
                        </Link>
                        <p className="text-xs text-on-surface-variant">{loan.bookAuthor}</p>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums">{formatDate(loan.borrowedAt)}</td>
                      <td className="px-4 py-3">
                        <p className="font-mono text-xs font-semibold tabular-nums">{formatDate(loan.dueAt)}</p>
                        {isDueSoon && (
                          <p className="mt-0.5 text-xs font-semibold text-tertiary">
                            Sắp đến hạn ({daysLeft === 0 ? 'hôm nay' : `còn ${daysLeft} ngày`})
                          </p>
                        )}
                        {loan.status === 'OVERDUE' && (
                          <p className="mt-0.5 text-xs font-semibold text-error">Đã quá hạn trả</p>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums">{formatDate(loan.returnedAt)}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${meta.className}`}>
                          {meta.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination page={loansPage.number} totalPages={loansPage.totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}

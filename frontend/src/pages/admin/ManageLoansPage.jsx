import { useCallback, useEffect, useState } from 'react';
import { loanApi } from '../../api/loanApi';
import { bookApi } from '../../api/bookApi';
import { authApi } from '../../api/authApi';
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

export default function ManageLoansPage() {
  const [loansPage, setLoansPage] = useState({ content: [], totalElements: 0, totalPages: 0, number: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [status, setStatus] = useState('');
  const [keyword, setKeyword] = useState('');
  const [appliedKeyword, setAppliedKeyword] = useState('');
  const [page, setPage] = useState(0);
  const [returningId, setReturningId] = useState(null);

  // Create loan modal (Admin at desk)
  const [createOpen, setCreateOpen] = useState(false);
  const [readers, setReaders] = useState([]);
  const [availableBooks, setAvailableBooks] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedBookId, setSelectedBookId] = useState('');
  const [creating, setCreating] = useState(false);
  const [modalError, setModalError] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const fetchLoans = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await loanApi.listAdminLoans({
        status: status || undefined,
        keyword: appliedKeyword || undefined,
        page,
        size: 15,
      });
      setLoansPage(res.data?.data || { content: [], totalElements: 0, totalPages: 0, number: 0 });
    } catch (err) {
      setError(getErrorMessage(err, 'Không thể tải danh sách phiếu mượn.'));
    } finally {
      setLoading(false);
    }
  }, [status, appliedKeyword, page]);

  useEffect(() => {
    fetchLoans();
  }, [fetchLoans]);

  const openCreateModal = async () => {
    setModalError('');
    setSelectedUserId('');
    setSelectedBookId('');
    setCreateOpen(true);
    try {
      const [usersRes, booksRes] = await Promise.all([
        authApi.listUsers({ role: 'READER', active: true, page: 0, size: 100 }),
        bookApi.getAll({ availableOnly: true, page: 0, size: 100 }),
      ]);
      setReaders(usersRes.data?.data?.content || []);
      setAvailableBooks(booksRes.data?.data?.content || []);
    } catch (err) {
      setModalError(getErrorMessage(err, 'Không thể tải danh sách độc giả / đầu sách.'));
    }
  };

  const handleCreateLoan = async (e) => {
    e.preventDefault();
    if (!selectedUserId || !selectedBookId) {
      setModalError('Vui lòng chọn đầy đủ độc giả và đầu sách.');
      return;
    }
    setCreating(true);
    setModalError('');
    try {
      await loanApi.borrow(Number(selectedBookId), Number(selectedUserId));
      setCreateOpen(false);
      showToast('Đã lập phiếu mượn thành công.');
      await fetchLoans();
    } catch (err) {
      setModalError(getErrorMessage(err, 'Không thể tạo phiếu mượn.'));
    } finally {
      setCreating(false);
    }
  };

  const handleReturn = async (loan) => {
    setReturningId(loan.id);
    setError('');
    try {
      await loanApi.returnBook(loan.id);
      showToast(`Đã ghi nhận trả sách "${loan.bookTitle}".`);
      await fetchLoans();
    } catch (err) {
      setError(getErrorMessage(err, 'Không thể xác nhận trả sách.'));
    } finally {
      setReturningId(null);
    }
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-3xl font-bold text-on-surface">Quản lý mượn trả sách</h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            Theo dõi toàn bộ phiếu mượn, lập phiếu tại quầy và xác nhận trả sách cập nhật tồn kho tự động.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container"
        >
          <span className="material-symbols-outlined text-lg" aria-hidden="true">add</span>
          Lập phiếu mượn mới
        </button>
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

      {/* Toolbar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setPage(0);
          setAppliedKeyword(keyword.trim());
        }}
        className="grid grid-cols-1 gap-3 rounded-md border border-outline-variant bg-surface-lowest p-4 md:grid-cols-12"
      >
        <div className="flex items-center gap-2 rounded border border-outline-variant bg-surface px-3 py-2 md:col-span-6">
          <span className="material-symbols-outlined text-lg text-on-surface-variant" aria-hidden="true">search</span>
          <input
            type="search"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Tìm theo tên độc giả, email hoặc tên sách..."
            className="w-full border-0 bg-transparent text-sm text-on-surface focus:outline-none"
          />
        </div>

        <select
          value={status}
          onChange={(e) => {
            setPage(0);
            setStatus(e.target.value);
          }}
          className="rounded border border-outline-variant bg-surface px-3 py-2 text-sm text-on-surface md:col-span-4"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="BORROWED">Đang mượn</option>
          <option value="OVERDUE">Quá hạn</option>
          <option value="RETURNED">Đã trả</option>
        </select>

        <button
          type="submit"
          className="rounded bg-primary px-4 py-2 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container md:col-span-2"
        >
          Lọc dữ liệu
        </button>
      </form>

      {/* Table */}
      {loading ? (
        <Loading />
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-outline-variant bg-surface-lowest">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-outline-variant bg-surface-low text-xs font-semibold text-on-surface-variant">
                <tr>
                  <th className="px-4 py-3">Độc giả</th>
                  <th className="px-4 py-3">Đầu sách</th>
                  <th className="px-4 py-3">Ngày mượn</th>
                  <th className="px-4 py-3">Hạn trả</th>
                  <th className="px-4 py-3">Ngày trả</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/60">
                {loansPage.content.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-on-surface-variant">
                      Chưa có phiếu mượn nào khớp điều kiện lọc.
                    </td>
                  </tr>
                ) : (
                  loansPage.content.map((loan) => {
                    const meta = LOAN_STATUS_META[loan.status] || {
                      label: loan.status,
                      className: 'bg-surface-container text-on-surface',
                    };
                    const daysLeft = getDaysRemaining(loan.dueAt);
                    const isDueSoon = loan.status === 'BORROWED' && daysLeft !== null && daysLeft >= 0 && daysLeft <= 2;

                    return (
                      <tr key={loan.id} className="hover:bg-surface-low/50">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-on-surface">{loan.userFullName}</p>
                          <p className="text-xs text-on-surface-variant">{loan.userEmail}</p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-on-surface">{loan.bookTitle}</p>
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
                        </td>
                        <td className="px-4 py-3 font-mono text-xs tabular-nums">{formatDate(loan.returnedAt)}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${meta.className}`}>
                            {meta.label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {loan.status !== 'RETURNED' ? (
                            <button
                              type="button"
                              disabled={returningId === loan.id}
                              onClick={() => handleReturn(loan)}
                              className="rounded border border-success/50 px-3 py-1 text-xs font-semibold text-success transition-colors hover:bg-success-container disabled:opacity-50"
                            >
                              {returningId === loan.id ? 'Đang xử lý...' : 'Trả sách'}
                            </button>
                          ) : (
                            <span className="text-xs text-on-surface-variant">Hoàn tất</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          <Pagination page={loansPage.number} totalPages={loansPage.totalPages} onPageChange={setPage} />
        </>
      )}

      {/* Create Loan Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-lg border border-outline-variant bg-surface-lowest p-6 shadow-card-hover">
            <div className="flex items-center justify-between border-b border-outline-variant/60 pb-3">
              <h2 className="font-headline text-xl font-semibold text-on-surface">Lập phiếu mượn tại quầy</h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded text-on-surface-variant hover:bg-surface-low"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateLoan} className="mt-4 flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-on-surface">Chọn độc giả *</label>
                <select
                  required
                  value={selectedUserId}
                  onChange={(e) => setSelectedUserId(e.target.value)}
                  className="rounded border border-outline-variant bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
                >
                  <option value="">-- Chọn tài khoản độc giả --</option>
                  {readers.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.fullName} ({r.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-on-surface">Chọn đầu sách còn sẵn *</label>
                <select
                  required
                  value={selectedBookId}
                  onChange={(e) => setSelectedBookId(e.target.value)}
                  className="rounded border border-outline-variant bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
                >
                  <option value="">-- Chọn đầu sách --</option>
                  {availableBooks.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title} (Còn {b.availableCopies}/{b.totalCopies})
                    </option>
                  ))}
                </select>
              </div>

              {modalError && (
                <p className="rounded bg-error-container px-3 py-2 text-sm text-on-error-container">{modalError}</p>
              )}

              <div className="flex items-center justify-end gap-2 border-t border-outline-variant/60 pt-3">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded border border-outline-variant px-4 py-2 text-sm font-semibold text-on-surface hover:bg-surface-low"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="rounded bg-primary px-5 py-2 text-sm font-semibold text-on-primary hover:bg-primary-container disabled:opacity-60"
                >
                  {creating ? 'Đang tạo...' : 'Tạo phiếu mượn'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

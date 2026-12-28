import { useCallback, useEffect, useState } from 'react';
import { authApi } from '../../api/authApi';
import { getErrorMessage } from '../../api/axiosClient';
import { useAuth } from '../../context/AuthContext';
import { ROLE_LABELS } from '../../utils/constants';
import { formatDate } from '../../utils/formatDate';
import Loading from '../../components/common/Loading';
import Pagination from '../../components/common/Pagination';

export default function ManageUsersPage() {
  const { user: currentUser } = useAuth();
  const [usersPage, setUsersPage] = useState({ content: [], totalElements: 0, totalPages: 0, number: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [keyword, setKeyword] = useState('');
  const [appliedKeyword, setAppliedKeyword] = useState('');
  const [role, setRole] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [page, setPage] = useState(0);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await authApi.listUsers({
        role: role || undefined,
        active: activeFilter === '' ? undefined : activeFilter === 'true',
        keyword: appliedKeyword || undefined,
        page,
        size: 15,
      });
      setUsersPage(res.data?.data || { content: [], totalElements: 0, totalPages: 0, number: 0 });
    } catch (err) {
      setError(getErrorMessage(err, 'Không thể tải danh sách người dùng.'));
    } finally {
      setLoading(false);
    }
  }, [role, activeFilter, appliedKeyword, page]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleToggleStatus = async (target) => {
    setError('');
    try {
      await authApi.updateUserStatus(target.id, !target.active);
      setToast(
        !target.active
          ? `Đã mở khóa tài khoản ${target.email}.`
          : `Đã khóa tài khoản ${target.email}.`
      );
      setTimeout(() => setToast(''), 3500);
      await fetchUsers();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 md:px-8">
      <div>
        <h1 className="font-headline text-3xl font-bold text-on-surface">Quản lý người dùng</h1>
        <p className="mt-1 text-sm text-on-surface-variant">
          Tra cứu tài khoản Độc giả / Quản trị viên và kiểm soát trạng thái truy cập hệ thống.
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
          placeholder="Tìm theo email hoặc họ tên..."
          className="rounded border border-outline-variant bg-surface px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none md:col-span-5"
        />
        <select
          value={role}
          onChange={(e) => {
            setPage(0);
            setRole(e.target.value);
          }}
          className="rounded border border-outline-variant bg-surface px-3 py-2 text-sm text-on-surface md:col-span-3"
        >
          <option value="">Tất cả vai trò</option>
          <option value="READER">Độc giả</option>
          <option value="ADMIN">Thủ thư / Admin</option>
        </select>
        <select
          value={activeFilter}
          onChange={(e) => {
            setPage(0);
            setActiveFilter(e.target.value);
          }}
          className="rounded border border-outline-variant bg-surface px-3 py-2 text-sm text-on-surface md:col-span-2"
        >
          <option value="">Mọi trạng thái</option>
          <option value="true">Hoạt động</option>
          <option value="false">Đã khóa</option>
        </select>
        <button
          type="submit"
          className="rounded bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:bg-primary-container md:col-span-2"
        >
          Tìm kiếm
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
                  <th className="px-4 py-3">Người dùng</th>
                  <th className="px-4 py-3">Vai trò</th>
                  <th className="px-4 py-3">Ngày tạo</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/60">
                {usersPage.content.map((u) => {
                  const isSelf = currentUser?.id === u.id;
                  return (
                    <tr key={u.id} className="hover:bg-surface-low/50">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-on-surface">
                          {u.fullName} {isSelf && <span className="text-xs font-normal text-primary">(Bạn)</span>}
                        </p>
                        <p className="text-xs text-on-surface-variant">{u.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            u.role === 'ADMIN'
                              ? 'bg-surface-container text-primary'
                              : 'bg-secondary-container text-on-secondary-container'
                          }`}
                        >
                          {ROLE_LABELS[u.role] || u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-on-surface-variant">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            u.active
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-error-container text-on-error-container'
                          }`}
                        >
                          {u.active ? 'Hoạt động' : 'Đã khóa'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          disabled={isSelf && u.active}
                          onClick={() => handleToggleStatus(u)}
                          className={`rounded border px-3 py-1 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                            u.active
                              ? 'border-error/40 text-error hover:bg-error-container/50'
                              : 'border-success/40 text-success hover:bg-success-container/50'
                          }`}
                        >
                          {u.active ? 'Khóa tài khoản' : 'Mở khóa'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination page={usersPage.number} totalPages={usersPage.totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}

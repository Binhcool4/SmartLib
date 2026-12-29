import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Loading from './Loading';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <Loading label="Đang xác thực phiên đăng nhập..." />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const roleNames = {
      ADMIN: 'Quản trị viên (Admin)',
      LIBRARIAN: 'Thủ thư',
      READER: 'Độc giả',
    };
    const allowedText = allowedRoles.map((r) => roleNames[r] || r).join(' / ');
    return (
      <div className="mx-auto max-w-lg px-6 py-20 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-error-container text-on-error-container">
          <span className="material-symbols-outlined text-2xl" aria-hidden="true">lock</span>
        </div>
        <h1 className="font-headline text-2xl font-semibold text-on-surface">
          Không đủ quyền truy cập
        </h1>
        <p className="mt-2 text-sm text-on-surface-variant">
          Chức năng này chỉ dành cho tài khoản: {allowedText}.
        </p>
        <a
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container"
        >
          Về trang Khám phá
        </a>
      </div>
    );
  }

  return children;
}

import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../api/axiosClient';

export default function LoginPage({ initialTab = 'login' }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const [tab, setTab] = useState(initialTab);
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register fields
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await login({ email: loginEmail.trim(), password: loginPassword });
      const isStaff = data?.role === 'ADMIN' || data?.role === 'LIBRARIAN';
      if (isStaff && from === '/') {
        navigate('/admin/books', { replace: true });
      } else {
        navigate(from, { replace: true });
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Email hoặc mật khẩu không chính xác.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (regPassword !== regConfirm) {
      setError('Mật khẩu xác nhận không trùng khớp.');
      return;
    }
    setSubmitting(true);
    try {
      await register({
        fullName: regName.trim(),
        email: regEmail.trim(),
        password: regPassword,
      });
      navigate('/', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Không thể đăng ký tài khoản. Vui lòng thử lại.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface p-4 md:p-8">
      <main className="flex w-full max-w-md flex-col gap-6">
        {/* Brand Header (Stitch DangNhap.html) */}
        <header className="flex flex-col items-center gap-2 text-center">
          <Link
            to="/"
            className="inline-flex h-12 w-12 items-center justify-center rounded-md bg-primary text-on-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <span className="material-symbols-outlined text-2xl" aria-hidden="true">local_library</span>
          </Link>
          <h1 className="font-headline text-3xl font-semibold text-on-surface">
            Thư viện sách thông minh
          </h1>
          <p className="max-w-sm text-sm text-on-surface-variant">
            Hệ thống quản lý thư viện và tìm kiếm tri thức thông minh
          </p>
        </header>

        {/* Auth Card */}
        <section
          aria-label="Xác thực tài khoản"
          className="flex flex-col gap-6 rounded-lg border border-outline-variant bg-surface-lowest p-6 md:p-8"
        >
          {/* Segmented Tab Switcher */}
          <div
            role="tablist"
            aria-label="Chọn hình thức xác thực"
            className="grid grid-cols-2 gap-1 rounded border border-outline-variant bg-surface-low p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'login'}
              onClick={() => {
                setTab('login');
                setError('');
              }}
              className={`rounded px-3 py-2 text-sm font-semibold transition-colors ${
                tab === 'login'
                  ? 'bg-surface-lowest text-primary shadow-card'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'register'}
              onClick={() => {
                setTab('register');
                setError('');
              }}
              className={`rounded px-3 py-2 text-sm font-semibold transition-colors ${
                tab === 'register'
                  ? 'bg-surface-lowest text-primary shadow-card'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Đăng ký độc giả
            </button>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded border border-error/30 bg-error-container px-3.5 py-2.5 text-sm text-on-error-container">
              <span className="material-symbols-outlined mt-0.5 text-base" aria-hidden="true">error</span>
              <span>{error}</span>
            </div>
          )}

          {tab === 'login' ? (
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="login-email" className="text-xs font-semibold text-on-surface">
                  Email tài khoản
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="vd: reader@smartlib.local"
                  className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="login-password" className="text-xs font-semibold text-on-surface">
                  Mật khẩu
                </label>
                <div className="relative flex items-center">
                  <input
                    id="login-password"
                    type={showPw ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Nhập mật khẩu của bạn"
                    className="w-full rounded border border-outline-variant bg-surface py-2.5 pl-3.5 pr-11 text-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    className="absolute right-2 inline-flex h-8 w-8 items-center justify-center rounded text-on-surface-variant hover:text-primary"
                  >
                    <span className="material-symbols-outlined text-lg" aria-hidden="true">
                      {showPw ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">login</span>
                {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
              </button>

              <div className="rounded border border-outline-variant/70 bg-surface-low p-3 text-xs text-on-surface-variant">
                <p className="font-semibold text-on-surface">Tài khoản thử nghiệm mặc định:</p>
                <p className="mt-1 font-mono">Độc giả: reader@smartlib.local / Reader@123</p>
                <p className="font-mono">Thủ thư: librarian@smartlib.local / Librarian@123</p>
                <p className="font-mono">Admin: admin@smartlib.local / Admin@123</p>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="reg-name" className="text-xs font-semibold text-on-surface">
                  Họ và tên
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Nguyễn Minh Anh"
                  className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="reg-email" className="text-xs font-semibold text-on-surface">
                  Email
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="ban-doc@example.com"
                  className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="reg-password" className="text-xs font-semibold text-on-surface">
                  Mật khẩu (tối thiểu 8 ký tự)
                </label>
                <input
                  id="reg-password"
                  type={showPw ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Nhập mật khẩu an toàn"
                  className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="reg-confirm" className="text-xs font-semibold text-on-surface">
                  Xác nhận mật khẩu
                </label>
                <input
                  id="reg-confirm"
                  type={showPw ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={regConfirm}
                  onChange={(e) => setRegConfirm(e.target.value)}
                  placeholder="Nhập lại mật khẩu"
                  className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">person_add</span>
                {submitting ? 'Đang tạo tài khoản...' : 'Tạo tài khoản độc giả'}
              </button>
            </form>
          )}
        </section>

        <p className="text-center text-sm text-on-surface-variant">
          <Link to="/" className="font-semibold text-primary hover:underline">
            ← Quay lại trang Khám phá sách
          </Link>
        </p>
      </main>
    </div>
  );
}

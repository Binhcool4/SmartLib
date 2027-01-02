import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ROLE_BADGE_CLASSES, ROLE_LABELS } from '../../utils/constants';
import ProfileModal from './ProfileModal';

export default function Navbar() {
  const { user, isReader, isAdmin, isStaff, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const navLinkClass = ({ isActive }) =>
    `whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-surface-container text-primary'
        : 'text-on-surface-variant hover:bg-surface-low hover:text-on-surface'
    }`;

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-outline-variant bg-surface-lowest">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-8">
          <div className="flex min-w-0 items-center gap-6">
            <Link
              to="/"
              className="flex shrink-0 items-center gap-2.5 rounded text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded bg-primary text-on-primary">
                <span className="material-symbols-outlined text-xl" aria-hidden="true">local_library</span>
              </span>
              <span className="font-headline text-lg font-semibold tracking-tight text-on-surface">
                Thư viện sách thông minh
              </span>
            </Link>

            <nav aria-label="Điều hướng chính" className="hidden items-center gap-1 lg:flex">
              <NavLink to="/" end className={navLinkClass}>
                Khám phá
              </NavLink>
              {isReader && (
                <>
                  <NavLink to="/my-loans" className={navLinkClass}>
                    Phiếu mượn
                  </NavLink>
                  <NavLink to="/my-reservations" className={navLinkClass}>
                    Đặt trước
                  </NavLink>
                </>
              )}
              {isStaff && (
                <>
                  <NavLink to="/admin/books" className={navLinkClass}>
                    Quản lý sách
                  </NavLink>
                  <NavLink to="/admin/loans" className={navLinkClass}>
                    Quản lý mượn trả
                  </NavLink>
                </>
              )}
              {isAdmin && (
                <NavLink to="/admin/users" className={navLinkClass}>
                  Quản trị hệ thống
                </NavLink>
              )}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            {!user ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="rounded px-3.5 py-2 text-sm font-semibold text-on-surface transition-colors hover:bg-surface-low"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="rounded bg-primary px-4 py-2 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container"
                >
                  Đăng ký
                </Link>
              </div>
            ) : (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-low px-3 py-1.5 transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary">
                    <span className="material-symbols-outlined text-base" aria-hidden="true">
                      {isAdmin ? 'admin_panel_settings' : isStaff ? 'badge' : 'person'}
                    </span>
                  </span>
                  <span className="hidden max-w-[140px] truncate text-sm font-semibold text-on-surface sm:inline">
                    {user.fullName}
                  </span>
                  <span
                    className={`hidden rounded-full px-2.5 py-0.5 text-xs font-semibold sm:inline ${
                      ROLE_BADGE_CLASSES[user.role] || 'bg-secondary-container text-on-secondary-container'
                    }`}
                  >
                    {ROLE_LABELS[user.role] || user.role}
                  </span>
                  <span className="material-symbols-outlined text-lg text-on-surface-variant" aria-hidden="true">
                    expand_more
                  </span>
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-60 rounded-md border border-outline-variant bg-surface-lowest p-1.5 shadow-card-hover"
                  >
                    <div className="border-b border-outline-variant/60 px-3 py-2">
                      <p className="truncate text-sm font-semibold text-on-surface">{user.fullName}</p>
                      <p className="truncate text-xs text-on-surface-variant">{user.email}</p>
                    </div>
                    <div className="flex flex-col gap-0.5 py-1 lg:hidden">
                      <Link
                        to="/"
                        onClick={() => setMenuOpen(false)}
                        className="rounded px-3 py-2 text-sm text-on-surface hover:bg-surface-low"
                      >
                        Khám phá
                      </Link>
                      {isReader && (
                        <>
                          <Link
                            to="/my-loans"
                            onClick={() => setMenuOpen(false)}
                            className="rounded px-3 py-2 text-sm text-on-surface hover:bg-surface-low"
                          >
                            Phiếu mượn của tôi
                          </Link>
                          <Link
                            to="/my-reservations"
                            onClick={() => setMenuOpen(false)}
                            className="rounded px-3 py-2 text-sm text-on-surface hover:bg-surface-low"
                          >
                            Đặt trước giữ chỗ
                          </Link>
                        </>
                      )}
                      {isStaff && (
                        <>
                          <Link
                            to="/admin/books"
                            onClick={() => setMenuOpen(false)}
                            className="rounded px-3 py-2 text-sm text-on-surface hover:bg-surface-low"
                          >
                            Quản lý sách
                          </Link>
                          <Link
                            to="/admin/loans"
                            onClick={() => setMenuOpen(false)}
                            className="rounded px-3 py-2 text-sm text-on-surface hover:bg-surface-low"
                          >
                            Quản lý mượn trả
                          </Link>
                        </>
                      )}
                      {isAdmin && (
                        <Link
                          to="/admin/users"
                          onClick={() => setMenuOpen(false)}
                          className="rounded px-3 py-2 text-sm text-on-surface hover:bg-surface-low"
                        >
                          Quản trị hệ thống
                        </Link>
                      )}
                    </div>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        setProfileOpen(true);
                      }}
                      className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm font-medium text-on-surface transition-colors hover:bg-surface-low"
                    >
                      <span className="material-symbols-outlined text-lg text-on-surface-variant" aria-hidden="true">
                        manage_accounts
                      </span>
                      Hồ sơ cá nhân
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm font-medium text-error transition-colors hover:bg-error-container/50"
                    >
                      <span className="material-symbols-outlined text-lg" aria-hidden="true">logout</span>
                      Đăng xuất
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      <ProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />
    </>
  );
}

import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { to: '/admin', label: 'Tổng quan', icon: 'dashboard', end: true, adminOnly: false },
  { to: '/admin/books', label: 'Quản lý đầu sách', icon: 'menu_book', adminOnly: false },
  { to: '/admin/loans', label: 'Quản lý mượn trả', icon: 'assignment', adminOnly: false },
  { to: '/admin/fines', label: 'Quản lý tiền phạt', icon: 'payments', adminOnly: false },
  { to: '/admin/reviews', label: 'Kiểm duyệt đánh giá', icon: 'rate_review', adminOnly: false },
  { to: '/admin/users', label: 'Quản lý người dùng', icon: 'group', adminOnly: true },
];

export default function Sidebar() {
  const { isAdmin } = useAuth();
  const visibleItems = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);

  return (
    <aside className="hidden w-64 shrink-0 border-r border-outline-variant bg-surface-lowest md:flex md:flex-col">
      <div className="border-b border-outline-variant/60 px-5 py-4">
        <p className="text-xs font-semibold text-on-surface-variant">
          {isAdmin ? 'Khu vực quản trị' : 'Khu vực nghiệp vụ'}
        </p>
        <p className="font-headline text-base font-semibold text-primary">
          {isAdmin ? 'Quản trị viên (Admin)' : 'Thủ thư (Librarian)'}
        </p>
      </div>
      <nav aria-label="Điều hướng quản trị" className="flex flex-col gap-1 p-3">
        {visibleItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-surface-container text-primary'
                  : 'text-on-surface-variant hover:bg-surface-low hover:text-on-surface'
              }`
            }
          >
            <span className="material-symbols-outlined text-xl" aria-hidden="true">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export const ROLES = {
  ADMIN: 'ADMIN',
  LIBRARIAN: 'LIBRARIAN',
  READER: 'READER',
};

export const ROLE_LABELS = {
  ADMIN: 'Quản trị viên',
  LIBRARIAN: 'Thủ thư',
  READER: 'Độc giả',
};

export const ROLE_BADGE_CLASSES = {
  ADMIN: 'bg-surface-container text-primary',
  LIBRARIAN: 'bg-amber-100 text-tertiary',
  READER: 'bg-secondary-container text-on-secondary-container',
};

export const LOAN_STATUS_META = {
  BORROWED: { label: 'Đang mượn', className: 'bg-surface-container text-primary' },
  OVERDUE: { label: 'Quá hạn', className: 'bg-error-container text-on-error-container' },
  RETURNED: { label: 'Đã trả', className: 'bg-success-container text-on-success-container' },
};

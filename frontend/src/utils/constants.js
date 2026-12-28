export const ROLES = {
  ADMIN: 'ADMIN',
  READER: 'READER',
};

export const ROLE_LABELS = {
  ADMIN: 'Thủ thư / Admin',
  READER: 'Độc giả',
};

export const LOAN_STATUS_META = {
  BORROWED: { label: 'Đang mượn', className: 'bg-surface-container text-primary' },
  OVERDUE: { label: 'Quá hạn', className: 'bg-error-container text-on-error-container' },
  RETURNED: { label: 'Đã trả', className: 'bg-success-container text-on-success-container' },
};

export default function Pagination({ page, totalPages, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null;

  const pages = [];
  const start = Math.max(0, page - 2);
  const end = Math.min(totalPages - 1, page + 2);
  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }

  return (
    <nav aria-label="Phân trang" className="flex items-center justify-center gap-2 pt-6">
      <button
        type="button"
        disabled={page <= 0}
        onClick={() => onPageChange(page - 1)}
        className="inline-flex items-center gap-1 rounded border border-outline-variant bg-surface-lowest px-3 py-1.5 text-sm font-semibold text-on-surface transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
      >
        <span className="material-symbols-outlined text-base" aria-hidden="true">chevron_left</span>
        <span>Trước</span>
      </button>

      {pages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onPageChange(p)}
          aria-current={p === page ? 'page' : undefined}
          className={`h-9 min-w-9 rounded px-3 text-sm font-semibold tabular-nums transition-colors ${
            p === page
              ? 'bg-primary text-on-primary'
              : 'border border-outline-variant bg-surface-lowest text-on-surface hover:border-primary hover:text-primary'
          }`}
        >
          {p + 1}
        </button>
      ))}

      <button
        type="button"
        disabled={page >= totalPages - 1}
        onClick={() => onPageChange(page + 1)}
        className="inline-flex items-center gap-1 rounded border border-outline-variant bg-surface-lowest px-3 py-1.5 text-sm font-semibold text-on-surface transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
      >
        <span>Sau</span>
        <span className="material-symbols-outlined text-base" aria-hidden="true">chevron_right</span>
      </button>
    </nav>
  );
}

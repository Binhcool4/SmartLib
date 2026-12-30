import { Link } from 'react-router-dom';

const COVER_TONES = [
  'from-[#004369] to-[#005B8D]',
  'from-[#5D5B7D] to-[#3B395B]',
  'from-[#633300] to-[#844703]',
  'from-[#0D5322] to-[#146C2E]',
  'from-[#1E3A5F] to-[#2C5282]',
];

export default function BookCard({ book }) {
  const isAvailable = (book?.availableCopies ?? 0) > 0;
  const tone = COVER_TONES[(book?.id || 0) % COVER_TONES.length];

  return (
    <Link
      to={`/books/${book.id}`}
      className="group flex flex-col overflow-hidden rounded-md border border-outline-variant bg-surface-lowest shadow-card transition-all duration-150 hover:border-outline hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      {/* Book Cover */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-surface-low">
        {book.coverUrl ? (
          <>
            <img
              src={book.coverUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-md"
              loading="lazy"
            />
            <img
              src={book.coverUrl}
              alt={book.title}
              className="relative z-10 h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
              loading="lazy"
            />
          </>
        ) : (
          <div className={`flex h-full w-full flex-col justify-between bg-gradient-to-br ${tone} p-5 text-white`}>
            <span className="font-mono text-xs opacity-80 tabular-nums">
              {book.isbn ? `ISBN ${book.isbn}` : 'SMARTLIB'}
            </span>
            <div>
              <p className="font-headline text-lg font-semibold leading-snug line-clamp-3">
                {book.title}
              </p>
              <p className="mt-2 text-xs font-medium opacity-85 line-clamp-1">{book.author}</p>
            </div>
          </div>
        )}
      </div>

      {/* Book Info */}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <span className="truncate text-xs font-semibold text-secondary">
            {book.categoryName || 'Chưa phân loại'}
          </span>
          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              isAvailable
                ? 'bg-success-container text-on-success-container'
                : 'bg-error-container text-on-error-container'
            }`}
          >
            <span className="material-symbols-outlined text-xs" aria-hidden="true">
              {isAvailable ? 'check_circle' : 'cancel'}
            </span>
            {isAvailable ? 'Còn sách' : 'Hết sách'}
          </span>
        </div>

        <h3 className="font-headline text-base font-semibold leading-snug text-on-surface line-clamp-2 group-hover:text-primary">
          {book.title}
        </h3>
        <p className="text-sm text-on-surface-variant line-clamp-1">{book.author}</p>

        <div className="mt-auto flex items-center justify-between border-t border-outline-variant/60 pt-3 text-xs text-on-surface-variant">
          <span className="font-mono font-medium tabular-nums">
            Còn {book.availableCopies}/{book.totalCopies} cuốn
          </span>
          <span className="inline-flex items-center gap-0.5 font-semibold text-primary">
            Xem chi tiết
            <span className="material-symbols-outlined text-sm" aria-hidden="true">arrow_forward</span>
          </span>
        </div>
      </div>
    </Link>
  );
}

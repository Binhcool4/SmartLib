export default function BookFilter({
  categories,
  keyword,
  categoryId,
  availableOnly,
  onKeywordChange,
  onCategoryChange,
  onAvailableOnlyChange,
  onSearchSubmit,
  onReset,
}) {
  return (
    <section
      aria-label="Tìm kiếm và lọc đầu sách"
      className="rounded-lg border border-outline-variant bg-surface-lowest p-4 md:p-5"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSearchSubmit();
        }}
        className="flex flex-col gap-4"
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="flex flex-1 items-center gap-2 rounded border border-outline-variant bg-surface px-3.5 py-2 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
            <span className="material-symbols-outlined text-xl text-on-surface-variant" aria-hidden="true">
              search
            </span>
            <input
              type="search"
              value={keyword}
              onChange={(e) => onKeywordChange(e.target.value)}
              placeholder="Tìm theo tên sách, tác giả, mã ISBN hoặc từ khóa..."
              className="w-full border-0 bg-transparent text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">search</span>
            Tìm kiếm
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onCategoryChange('')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                categoryId === ''
                  ? 'bg-primary text-on-primary'
                  : 'border border-outline-variant bg-surface text-on-surface-variant hover:border-primary hover:text-primary'
              }`}
            >
              Tất cả danh mục
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategoryChange(String(cat.id))}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  String(categoryId) === String(cat.id)
                    ? 'bg-primary text-on-primary'
                    : 'border border-outline-variant bg-surface text-on-surface-variant hover:border-primary hover:text-primary'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-on-surface">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => onAvailableOnlyChange(e.target.checked)}
                className="h-4 w-4 rounded border-outline-variant text-primary focus:ring-primary"
              />
              Chỉ hiện sách còn sẵn
            </label>

            {(keyword || categoryId || availableOnly) && (
              <button
                type="button"
                onClick={onReset}
                className="text-xs font-semibold text-tertiary hover:underline"
              >
                Đặt lại
              </button>
            )}
          </div>
        </div>
      </form>
    </section>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { bookApi } from '../../api/bookApi';
import { getErrorMessage } from '../../api/axiosClient';
import BookFilter from '../../components/book/BookFilter';
import BookCard from '../../components/book/BookCard';
import Pagination from '../../components/common/Pagination';
import Loading from '../../components/common/Loading';

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [booksPage, setBooksPage] = useState({ content: [], totalElements: 0, totalPages: 0, number: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [keyword, setKeyword] = useState('');
  const [appliedKeyword, setAppliedKeyword] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [page, setPage] = useState(0);

  useEffect(() => {
    bookApi
      .getCategories()
      .then((res) => setCategories(res.data?.data || []))
      .catch(() => setCategories([]));
  }, []);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await bookApi.getAll({
        keyword: appliedKeyword || undefined,
        categoryId: categoryId || undefined,
        availableOnly,
        page,
        size: 12,
      });
      setBooksPage(res.data?.data || { content: [], totalElements: 0, totalPages: 0, number: 0 });
    } catch (err) {
      setError(getErrorMessage(err, 'Không thể tải danh sách đầu sách.'));
    } finally {
      setLoading(false);
    }
  }, [appliedKeyword, categoryId, availableOnly, page]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const handleSearchSubmit = () => {
    setPage(0);
    setAppliedKeyword(keyword.trim());
  };

  const handleCategoryChange = (value) => {
    setPage(0);
    setCategoryId(value);
  };

  const handleAvailableChange = (checked) => {
    setPage(0);
    setAvailableOnly(checked);
  };

  const handleReset = () => {
    setKeyword('');
    setAppliedKeyword('');
    setCategoryId('');
    setAvailableOnly(false);
    setPage(0);
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 md:px-8">
      {/* Header workspace (no marketing bloat per gemini-frontend-design & Stitch KhamPha.html) */}
      <section className="flex flex-col gap-2">
        <h1 className="font-headline text-3xl font-bold tracking-tight text-on-surface md:text-4xl">
          Khám phá kho tri thức
        </h1>
        <p className="max-w-2xl text-base text-on-surface-variant">
          Tra cứu đầu sách học thuật, kiểm tra số lượng bản sao sẵn có trên kệ và thực hiện mượn trực tuyến nhanh chóng.
        </p>
      </section>

      <BookFilter
        categories={categories}
        keyword={keyword}
        categoryId={categoryId}
        availableOnly={availableOnly}
        onKeywordChange={setKeyword}
        onCategoryChange={handleCategoryChange}
        onAvailableOnlyChange={handleAvailableChange}
        onSearchSubmit={handleSearchSubmit}
        onReset={handleReset}
      />

      {/* Results Header */}
      <div className="flex items-center justify-between gap-4 border-b border-outline-variant/60 pb-3">
        <h2 className="font-headline text-xl font-semibold text-on-surface">
          Danh mục đầu sách
        </h2>
        <span className="font-mono text-sm text-on-surface-variant tabular-nums">
          {booksPage.totalElements} đầu sách
        </span>
      </div>

      {error && (
        <div className="rounded-md border border-error/30 bg-error-container px-4 py-3 text-sm text-on-error-container">
          {error}
        </div>
      )}

      {loading ? (
        <Loading label="Đang tải kho sách..." />
      ) : booksPage.content.length === 0 ? (
        <div className="rounded-lg border border-outline-variant bg-surface-lowest px-6 py-16 text-center">
          <span className="material-symbols-outlined text-4xl text-on-surface-variant" aria-hidden="true">
            menu_book
          </span>
          <p className="mt-3 font-headline text-lg font-semibold text-on-surface">
            Không tìm thấy đầu sách phù hợp
          </p>
          <p className="mt-1 text-sm text-on-surface-variant">
            Thử đổi từ khóa tìm kiếm hoặc bỏ bớt điều kiện lọc.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-4 rounded bg-primary px-4 py-2 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container"
          >
            Xem toàn bộ sách
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {booksPage.content.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
          <Pagination page={booksPage.number} totalPages={booksPage.totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}

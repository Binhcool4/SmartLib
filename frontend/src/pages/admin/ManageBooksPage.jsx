import { useCallback, useEffect, useState } from 'react';
import { bookApi } from '../../api/bookApi';
import { getErrorMessage } from '../../api/axiosClient';
import { resizeCoverImage } from '../../utils/resizeCoverImage';
import Loading from '../../components/common/Loading';
import Pagination from '../../components/common/Pagination';

const EMPTY_BOOK = {
  title: '',
  author: '',
  isbn: '',
  categoryId: '',
  totalCopies: 1,
  description: '',
  tags: '',
};

export default function ManageBooksPage() {
  const [categories, setCategories] = useState([]);
  const [booksPage, setBooksPage] = useState({ content: [], totalElements: 0, totalPages: 0, number: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [keyword, setKeyword] = useState('');
  const [appliedKeyword, setAppliedKeyword] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [page, setPage] = useState(0);

  // Book Modal
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [form, setForm] = useState(EMPTY_BOOK);
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState('');
  const [savingBook, setSavingBook] = useState(false);
  const [modalError, setModalError] = useState('');

  // Category Modal
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catError, setCatError] = useState('');

  const loadCategories = useCallback(async () => {
    try {
      const res = await bookApi.getCategories();
      setCategories(res.data?.data || []);
    } catch {
      setCategories([]);
    }
  }, []);

  const loadBooks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await bookApi.listAdminBooks({
        keyword: appliedKeyword || undefined,
        categoryId: categoryId || undefined,
        page,
        size: 15,
      });
      setBooksPage(res.data?.data || { content: [], totalElements: 0, totalPages: 0, number: 0 });
    } catch (err) {
      setError(getErrorMessage(err, 'Không thể tải danh sách đầu sách.'));
    } finally {
      setLoading(false);
    }
  }, [appliedKeyword, categoryId, page]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    loadBooks();
  }, [loadBooks]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const openCreateModal = () => {
    setEditingBook(null);
    setForm(EMPTY_BOOK);
    setCoverFile(null);
    setCoverPreview('');
    setModalError('');
    setBookModalOpen(true);
  };

  const openEditModal = (book) => {
    setEditingBook(book);
    setForm({
      title: book.title || '',
      author: book.author || '',
      isbn: book.isbn || '',
      categoryId: book.categoryId ? String(book.categoryId) : '',
      totalCopies: book.totalCopies ?? 1,
      description: book.description || '',
      tags: book.tags || '',
    });
    setCoverFile(null);
    setCoverPreview(book.coverUrl || '');
    setModalError('');
    setBookModalOpen(true);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setModalError('');
    try {
      const processed = await resizeCoverImage(file);
      setCoverFile(processed);
      setCoverPreview(URL.createObjectURL(processed));
    } catch (err) {
      setCoverFile(null);
      setModalError(err?.message || 'Không thể xử lý ảnh bìa.');
    }
  };

  const handleSaveBook = async (e) => {
    e.preventDefault();
    setSavingBook(true);
    setModalError('');
    try {
      const payload = {
        title: form.title.trim(),
        author: form.author.trim(),
        isbn: form.isbn.trim() || null,
        categoryId: form.categoryId ? Number(form.categoryId) : null,
        totalCopies: Number(form.totalCopies),
        description: form.description.trim() || null,
        tags: form.tags.trim() || null,
      };
      if (editingBook) {
        await bookApi.updateBook(editingBook.id, payload, coverFile);
        showToast('Đã cập nhật đầu sách thành công.');
      } else {
        await bookApi.createBook(payload, coverFile);
        showToast('Đã thêm đầu sách mới thành công.');
      }
      setBookModalOpen(false);
      await Promise.all([loadBooks(), loadCategories()]);
    } catch (err) {
      setModalError(getErrorMessage(err, 'Không thể lưu thông tin sách.'));
    } finally {
      setSavingBook(false);
    }
  };

  const handleToggleActive = async (book) => {
    setError('');
    try {
      if (book.active) {
        await bookApi.softDeleteBook(book.id);
        showToast(`Đã ẩn đầu sách "${book.title}".`);
      } else {
        await bookApi.restoreBook(book.id);
        showToast(`Đã hiển thị lại "${book.title}".`);
      }
      await loadBooks();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    setCatError('');
    try {
      await bookApi.createCategory({ name: catName.trim(), description: catDesc.trim() || null });
      setCatName('');
      setCatDesc('');
      showToast('Đã thêm danh mục mới.');
      await loadCategories();
    } catch (err) {
      setCatError(getErrorMessage(err));
    }
  };

  const handleDeleteCategory = async (catId) => {
    setCatError('');
    try {
      await bookApi.deleteCategory(catId);
      showToast('Đã xóa danh mục.');
      await loadCategories();
    } catch (err) {
      setCatError(getErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 md:px-8">
      {/* Header (Stitch QuanLySach.html) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-3xl font-bold text-on-surface">
            Quản lý danh mục &amp; đầu sách
          </h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            Thêm, chỉnh sửa thông tin sách, tải ảnh bìa lên MinIO và kiểm soát tồn kho bản sao.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setCatError('');
              setCatModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded border border-outline-variant bg-surface-lowest px-4 py-2.5 text-sm font-semibold text-on-surface transition-colors hover:border-primary hover:text-primary"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">category</span>
            Danh mục ({categories.length})
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">add</span>
            Thêm sách mới
          </button>
        </div>
      </div>

      {toast && (
        <div className="rounded border border-success/30 bg-success-container px-4 py-2.5 text-sm font-medium text-on-success-container">
          {toast}
        </div>
      )}
      {error && (
        <div className="rounded border border-error/30 bg-error-container px-4 py-2.5 text-sm text-on-error-container">
          {error}
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setPage(0);
          setAppliedKeyword(keyword.trim());
        }}
        className="grid grid-cols-1 gap-3 rounded-md border border-outline-variant bg-surface-lowest p-4 md:grid-cols-12"
      >
        <div className="flex items-center gap-2 rounded border border-outline-variant bg-surface px-3 py-2 md:col-span-6">
          <span className="material-symbols-outlined text-lg text-on-surface-variant" aria-hidden="true">search</span>
          <input
            type="search"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Tìm theo tên sách, tác giả, mã ISBN..."
            className="w-full border-0 bg-transparent text-sm text-on-surface focus:outline-none"
          />
        </div>
        <select
          value={categoryId}
          onChange={(e) => {
            setPage(0);
            setCategoryId(e.target.value);
          }}
          className="rounded border border-outline-variant bg-surface px-3 py-2 text-sm text-on-surface md:col-span-4"
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded bg-primary px-4 py-2 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container md:col-span-2"
        >
          Lọc dữ liệu
        </button>
      </form>

      {/* Data Table */}
      {loading ? (
        <Loading />
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-outline-variant bg-surface-lowest">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-outline-variant bg-surface-low text-xs font-semibold text-on-surface-variant">
                <tr>
                  <th className="px-4 py-3">Đầu sách</th>
                  <th className="px-4 py-3">Danh mục</th>
                  <th className="px-4 py-3">ISBN</th>
                  <th className="px-4 py-3 text-center">Tồn kho</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/60">
                {booksPage.content.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-on-surface-variant">
                      Chưa có đầu sách nào khớp điều kiện lọc.
                    </td>
                  </tr>
                ) : (
                  booksPage.content.map((book) => (
                    <tr key={book.id} className="hover:bg-surface-low/50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {book.coverUrl ? (
                            <img
                              src={book.coverUrl}
                              alt=""
                              className="h-12 w-9 shrink-0 rounded-sm border border-outline-variant object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-9 shrink-0 items-center justify-center rounded-sm bg-surface-container text-primary">
                              <span className="material-symbols-outlined text-base" aria-hidden="true">book</span>
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-on-surface">{book.title}</p>
                            <p className="truncate text-xs text-on-surface-variant">{book.author}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-secondary">
                        {book.categoryName || '—'}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-on-surface-variant">
                        {book.isbn || '—'}
                      </td>
                      <td className="px-4 py-3 text-center font-mono text-xs font-semibold tabular-nums">
                        <span
                          className={
                            book.availableCopies > 0 ? 'text-on-success-container' : 'text-on-error-container'
                          }
                        >
                          {book.availableCopies}/{book.totalCopies}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            book.active
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-surface-highest text-on-surface-variant'
                          }`}
                        >
                          {book.active ? 'Đang hiển thị' : 'Đã ẩn'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(book)}
                            className="rounded border border-outline-variant px-2.5 py-1 text-xs font-semibold text-on-surface hover:border-primary hover:text-primary"
                          >
                            Sửa
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleActive(book)}
                            className={`rounded border px-2.5 py-1 text-xs font-semibold ${
                              book.active
                                ? 'border-error/40 text-error hover:bg-error-container/50'
                                : 'border-success/40 text-success hover:bg-success-container/50'
                            }`}
                          >
                            {book.active ? 'Ẩn' : 'Hiện lại'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <Pagination page={booksPage.number} totalPages={booksPage.totalPages} onPageChange={setPage} />
        </>
      )}

      {/* Create / Edit Book Modal */}
      {bookModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-outline-variant bg-surface-lowest p-6 shadow-card-hover">
            <div className="flex items-center justify-between border-b border-outline-variant/60 pb-3">
              <h2 className="font-headline text-xl font-semibold text-on-surface">
                {editingBook ? 'Chỉnh sửa đầu sách' : 'Thêm đầu sách mới'}
              </h2>
              <button
                type="button"
                onClick={() => setBookModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded text-on-surface-variant hover:bg-surface-low"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">close</span>
              </button>
            </div>

            <form onSubmit={handleSaveBook} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1 sm:col-span-2">
                <label className="text-xs font-semibold text-on-surface">Tên đầu sách *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="rounded border border-outline-variant bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-on-surface">Tác giả *</label>
                <input
                  required
                  value={form.author}
                  onChange={(e) => setForm({ ...form, author: e.target.value })}
                  className="rounded border border-outline-variant bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-on-surface">Mã ISBN</label>
                <input
                  value={form.isbn}
                  onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                  placeholder="978..."
                  className="rounded border border-outline-variant bg-surface px-3 py-2 font-mono text-sm focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-on-surface">Danh mục</label>
                <select
                  value={form.categoryId}
                  onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                  className="rounded border border-outline-variant bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
                >
                  <option value="">-- Chọn danh mục --</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-on-surface">Tổng số bản sao *</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.totalCopies}
                  onChange={(e) => setForm({ ...form, totalCopies: e.target.value })}
                  className="rounded border border-outline-variant bg-surface px-3 py-2 font-mono text-sm focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1 sm:col-span-2">
                <label className="text-xs font-semibold text-on-surface">Từ khóa (tags, phân cách bằng dấu phẩy)</label>
                <input
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  placeholder="vd: lap trinh, backend, java"
                  className="rounded border border-outline-variant bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1 sm:col-span-2">
                <label className="text-xs font-semibold text-on-surface">Mô tả nội dung</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="rounded border border-outline-variant bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-2 sm:col-span-2">
                <label className="text-xs font-semibold text-on-surface">
                  Ảnh bìa sách (tải lên MinIO — JPEG/PNG/WebP ≤ 5 MB)
                </label>
                <div className="flex items-center gap-4">
                  {coverPreview && (
                    <img
                      src={coverPreview}
                      alt="Xem trước ảnh bìa"
                      className="aspect-[3/4] w-16 shrink-0 rounded border border-outline-variant object-cover"
                    />
                  )}
                  <div className="flex flex-col gap-1">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileChange}
                      className="text-xs text-on-surface-variant"
                    />
                    <p className="text-[11px] text-on-surface-variant">
                      Hệ thống tự động cắt giữa và chuẩn hóa về kích thước bìa dọc <strong>600×800 px (3:4)</strong> trước khi lưu.
                    </p>
                  </div>
                </div>
              </div>

              {modalError && (
                <div className="rounded bg-error-container px-3 py-2 text-sm text-on-error-container sm:col-span-2">
                  {modalError}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 border-t border-outline-variant/60 pt-4 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setBookModalOpen(false)}
                  className="rounded border border-outline-variant px-4 py-2 text-sm font-semibold text-on-surface hover:bg-surface-low"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingBook}
                  className="rounded bg-primary px-5 py-2 text-sm font-semibold text-on-primary hover:bg-primary-container disabled:opacity-60"
                >
                  {savingBook ? 'Đang lưu...' : editingBook ? 'Cập nhật sách' : 'Thêm sách'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Categories Modal */}
      {catModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-lg border border-outline-variant bg-surface-lowest p-6 shadow-card-hover">
            <div className="flex items-center justify-between border-b border-outline-variant/60 pb-3">
              <h2 className="font-headline text-xl font-semibold text-on-surface">Quản lý danh mục</h2>
              <button
                type="button"
                onClick={() => setCatModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded text-on-surface-variant hover:bg-surface-low"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateCategory} className="mt-4 flex flex-col gap-2">
              <input
                required
                placeholder="Tên danh mục mới"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                className="rounded border border-outline-variant bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
              />
              <div className="flex gap-2">
                <input
                  placeholder="Mô tả ngắn (tùy chọn)"
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  className="flex-1 rounded border border-outline-variant bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:bg-primary-container"
                >
                  Thêm
                </button>
              </div>
            </form>

            {catError && (
              <p className="mt-3 rounded bg-error-container px-3 py-2 text-sm text-on-error-container">{catError}</p>
            )}

            <ul className="mt-4 max-h-64 divide-y divide-outline-variant/60 overflow-y-auto rounded border border-outline-variant">
              {categories.map((cat) => (
                <li key={cat.id} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm">
                  <div>
                    <p className="font-semibold text-on-surface">{cat.name}</p>
                    <p className="text-xs text-on-surface-variant">{cat.bookCount} đầu sách</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat.id)}
                    className="rounded border border-error/40 px-2.5 py-1 text-xs font-semibold text-error hover:bg-error-container/50"
                  >
                    Xóa
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

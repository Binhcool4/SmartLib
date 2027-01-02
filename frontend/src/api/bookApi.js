import axiosClient from './axiosClient';

export const bookApi = {
  // Public
  getCategories: () => axiosClient.get('/categories'),
  getAll: (params) => axiosClient.get('/books', { params }),
  getById: (id) => axiosClient.get(`/books/${id}`),
  getReviews: (bookId) => axiosClient.get(`/books/${bookId}/reviews`),
  createReview: (bookId, payload) => axiosClient.post(`/books/${bookId}/reviews`, payload),

  // Admin Categories
  createCategory: (payload) => axiosClient.post('/admin/categories', payload),
  updateCategory: (id, payload) => axiosClient.put(`/admin/categories/${id}`, payload),
  deleteCategory: (id) => axiosClient.delete(`/admin/categories/${id}`),

  // Admin Books
  listAdminBooks: (params) => axiosClient.get('/admin/books', { params }),
  createBook: (bookData, coverFile) => {
    if (coverFile) {
      const formData = new FormData();
      formData.append('book', new Blob([JSON.stringify(bookData)], { type: 'application/json' }));
      formData.append('cover', coverFile);
      return axiosClient.post('/admin/books', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
    return axiosClient.post('/admin/books', bookData);
  },
  updateBook: (id, bookData, coverFile) => {
    if (coverFile) {
      const formData = new FormData();
      formData.append('book', new Blob([JSON.stringify(bookData)], { type: 'application/json' }));
      formData.append('cover', coverFile);
      return axiosClient.put(`/admin/books/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
    return axiosClient.put(`/admin/books/${id}`, bookData);
  },
  softDeleteBook: (id) => axiosClient.delete(`/admin/books/${id}`),
  restoreBook: (id) => axiosClient.patch(`/admin/books/${id}/restore`),

  // Admin Reviews (F08)
  listAdminReviews: (params) => axiosClient.get('/admin/reviews', { params }),
  updateReviewVisibility: (id, visible) =>
    axiosClient.patch(`/admin/reviews/${id}/visibility`, { visible }),
};

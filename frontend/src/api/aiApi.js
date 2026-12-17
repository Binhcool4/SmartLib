import axiosClient from './axiosClient';

export const aiApi = {
  search: (q) => axiosClient.get('/ai/search', { params: { q } }),
  getSummary: (bookId) => axiosClient.get(`/ai/books/${bookId}/summary`),
  chat: (message) => axiosClient.post('/ai/chat', { message }),
};

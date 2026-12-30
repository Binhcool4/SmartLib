import axiosClient from './axiosClient';

export const aiApi = {
  search: (q) => axiosClient.get('/ai/search', { params: { q } }),
  getSummary: (bookId) => axiosClient.get(`/ai/books/${bookId}/summary`),
  getRecommendations: (limit = 4) => axiosClient.get('/ai/recommendations', { params: { limit } }),
  chat: (message) => axiosClient.post('/ai/chat', { message }),
};

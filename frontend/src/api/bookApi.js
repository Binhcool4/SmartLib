import axiosClient from './axiosClient';

export const bookApi = {
  getAll: (params) => axiosClient.get('/books', { params }),
  getById: (id) => axiosClient.get(`/books/${id}`),
};

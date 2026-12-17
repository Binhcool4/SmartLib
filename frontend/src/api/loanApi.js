import axiosClient from './axiosClient';

export const loanApi = {
  getMyLoans: () => axiosClient.get('/loans/my'),
  borrow: (bookId) => axiosClient.post('/loans', { bookId }),
};

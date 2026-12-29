import axiosClient from './axiosClient';

export const loanApi = {
  getMyLoans: (params) => axiosClient.get('/loans/my', { params }),
  borrow: (bookId, userId = null) =>
    axiosClient.post('/loans', userId ? { bookId, userId } : { bookId }),
  listAdminLoans: (params) => axiosClient.get('/admin/loans', { params }),
  listReaders: (params) => axiosClient.get('/admin/loans/readers', { params }),
  returnBook: (loanId) => axiosClient.post(`/admin/loans/${loanId}/return`),
};

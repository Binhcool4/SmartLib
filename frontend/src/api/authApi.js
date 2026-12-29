import axiosClient from './axiosClient';

export const authApi = {
  login: (payload) => axiosClient.post('/auth/login', payload),
  register: (payload) => axiosClient.post('/auth/register', payload),
  me: () => axiosClient.get('/users/me'),
  updateProfile: (payload) => axiosClient.put('/users/me', payload),
  listUsers: (params) => axiosClient.get('/admin/users', { params }),
  createLibrarian: (payload) => axiosClient.post('/admin/users', payload),
  updateUserStatus: (id, active) => axiosClient.patch(`/admin/users/${id}/status`, { active }),
};

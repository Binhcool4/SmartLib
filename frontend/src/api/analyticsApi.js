import axiosClient from './axiosClient';

export const analyticsApi = {
  getOverview: () => axiosClient.get('/admin/analytics/overview'),
  getOverdue: () => axiosClient.get('/admin/analytics/overdue'),
};

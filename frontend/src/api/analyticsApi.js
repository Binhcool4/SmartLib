import axiosClient from './axiosClient';

export const analyticsApi = {
  getOverview: () => axiosClient.get('/admin/analytics/overview'),
  getOverdue: (daysAhead = 2) =>
    axiosClient.get('/admin/analytics/overdue', { params: { daysAhead } }),
};

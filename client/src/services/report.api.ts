import apiClient from './api.client';

export const reportApi = {
    getReports: (params?: any) => apiClient.get('/platform/reports', { params }).then(r => r.data),
    getReport: (id: string) => apiClient.get(`/platform/reports/${id}`).then(r => r.data.data),
    createReport: (data: any) => apiClient.post('/platform/reports', data).then(r => r.data.data),
    updateReport: (id: string, data: any) => apiClient.patch(`/platform/reports/${id}`, data).then(r => r.data.data),
    executeReport: (id: string, params?: any) => apiClient.post(`/platform/reports/${id}/execute`, params).then(r => r.data.data),
};

import apiClient from './api.client';

export const workflowApi = {
    getAll: (params?: any) => apiClient.get('/platform/workflows', { params }).then(r => r.data),
    getById: (id: string) => apiClient.get(`/platform/workflows/${id}`).then(r => r.data.data),
    create: (data: any) => apiClient.post('/platform/workflows', data).then(r => r.data.data),
    update: (id: string, data: any) => apiClient.patch(`/platform/workflows/${id}`, data).then(r => r.data.data),
};

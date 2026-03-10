import apiClient from './api.client';

// ─── Dashboard API ────────────────────────────────────────────────────────────
export const dashboardApi = {
    getDashboard: () => apiClient.get('/dashboard').then(r => r.data.data),
};

// ─── Opportunities API ────────────────────────────────────────────────────────
export const opportunityApi = {
    getAll: (params?: any) => apiClient.get('/opportunities', { params }).then(r => r.data),
    getById: (id: string) => apiClient.get(`/opportunities/${id}`).then(r => r.data.data),
    create: (data: any) => apiClient.post('/opportunities', data).then(r => r.data.data),
    update: (id: string, data: any) => apiClient.patch(`/opportunities/${id}`, data).then(r => r.data.data),
    delete: (id: string) => apiClient.delete(`/opportunities/${id}`),
    getByAccount: (accountId: string) => apiClient.get(`/opportunities/account/${accountId}`).then(r => r.data.data),
};

// ─── Accounts API ─────────────────────────────────────────────────────────────
export const accountApi = {
    getAll: (params?: any) => apiClient.get('/accounts', { params }).then(r => r.data),
    getById: (id: string) => apiClient.get(`/accounts/${id}`).then(r => r.data.data),
    create: (data: any) => apiClient.post('/accounts', data).then(r => r.data.data),
    update: (id: string, data: any) => apiClient.patch(`/accounts/${id}`, data).then(r => r.data.data),
    delete: (id: string) => apiClient.delete(`/accounts/${id}`),
    search: (q: string) => apiClient.get('/accounts/search', { params: { q } }).then(r => r.data.data),
};

// ─── Activities API ───────────────────────────────────────────────────────────
export const activityApi = {
    getAll: (params?: any) => apiClient.get('/activities', { params }).then(r => r.data),
    getById: (id: string) => apiClient.get(`/activities/${id}`).then(r => r.data.data),
    create: (data: any) => apiClient.post('/activities', data).then(r => r.data.data),
    update: (id: string, data: any) => apiClient.patch(`/activities/${id}`, data).then(r => r.data.data),
    delete: (id: string) => apiClient.delete(`/activities/${id}`),
    getByOpportunity: (oppId: string) => apiClient.get(`/activities/opportunity/${oppId}`).then(r => r.data.data),
};

// ─── Contacts API ─────────────────────────────────────────────────────────────
export const contactApi = {
    getAll: (params?: any) => apiClient.get('/contacts', { params }).then(r => r.data),
    getById: (id: string) => apiClient.get(`/contacts/${id}`).then(r => r.data.data),
    create: (data: any) => apiClient.post('/contacts', data).then(r => r.data.data),
    update: (id: string, data: any) => apiClient.patch(`/contacts/${id}`, data).then(r => r.data.data),
    delete: (id: string) => apiClient.delete(`/contacts/${id}`),
    getByAccount: (accountId: string) => apiClient.get(`/contacts/account/${accountId}`).then(r => r.data.data),
};

// ─── Leads API ────────────────────────────────────────────────────────────────
export const leadApi = {
    getAll: (params?: any) => apiClient.get('/leads', { params }).then(r => r.data),
    getById: (id: string) => apiClient.get(`/leads/${id}`).then(r => r.data.data),
    create: (data: any) => apiClient.post('/leads', data).then(r => r.data.data),
    update: (id: string, data: any) => apiClient.patch(`/leads/${id}`, data).then(r => r.data.data),
    delete: (id: string) => apiClient.delete(`/leads/${id}`),
    convert: (id: string, data?: any) => apiClient.post(`/leads/${id}/convert`, data).then(r => r.data.data),
};

// ─── Orders API ───────────────────────────────────────────────────────────────
export const orderApi = {
    getAll: (params?: any) => apiClient.get('/orders', { params }).then(r => r.data),
    getById: (id: string) => apiClient.get(`/orders/${id}`).then(r => r.data.data),
    create: (data: any) => apiClient.post('/orders', data).then(r => r.data.data),
    update: (id: string, data: any) => apiClient.patch(`/orders/${id}`, data).then(r => r.data.data),
    delete: (id: string) => apiClient.delete(`/orders/${id}`),
};

export * from './workflow.api';
export * from './report.api';

import axios from 'axios';
import { useAuthStore } from '../store';

const apiClient = axios.create({
    baseURL: '/api',
    headers: { 'Content-Type': 'application/json' },
});

// Request interceptor: attach auth token and tenant
apiClient.interceptors.request.use((config) => {
    const { token, user } = useAuthStore.getState();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    if (user?.tenantId) {
        config.headers['X-Tenant-Id'] = user.tenantId;
    }
    return config;
});

// Response interceptor: handle errors
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            useAuthStore.getState().logout();
        }
        return Promise.reject(error);
    }
);

export default apiClient;

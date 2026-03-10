import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dashboardApi, opportunityApi, accountApi, activityApi, contactApi, leadApi, orderApi } from '../services/api';

// ─── Dashboard ────────────────────────────────────────────────────────────────
export function useDashboard() {
    return useQuery({
        queryKey: ['dashboard'],
        queryFn: dashboardApi.getDashboard,
        staleTime: 5 * 60 * 1000,
        refetchInterval: 5 * 60 * 1000,
    });
}

// ─── Opportunities ────────────────────────────────────────────────────────────
export function useOpportunities(params?: any) {
    return useQuery({
        queryKey: ['opportunities', params],
        queryFn: () => opportunityApi.getAll(params),
        staleTime: 30 * 1000,
    });
}

export function useOpportunity(id: string) {
    return useQuery({
        queryKey: ['opportunity', id],
        queryFn: () => opportunityApi.getById(id),
        enabled: !!id,
    });
}

export function useCreateOpportunity() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (data: any) => opportunityApi.create(data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['opportunities'] });
            qc.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}

export function useUpdateOpportunity() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: any }) => opportunityApi.update(id, data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['opportunities'] });
            qc.invalidateQueries({ queryKey: ['opportunity'] });
            qc.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}

// ─── Accounts ─────────────────────────────────────────────────────────────────
export function useAccounts(params?: any) {
    return useQuery({
        queryKey: ['accounts', params],
        queryFn: () => accountApi.getAll(params),
        staleTime: 30 * 1000,
    });
}

export function useAccount(id: string) {
    return useQuery({
        queryKey: ['account', id],
        queryFn: () => accountApi.getById(id),
        enabled: !!id,
    });
}

export function useCreateAccount() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (data: any) => accountApi.create(data),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['accounts'] }),
    });
}

// ─── Activities ───────────────────────────────────────────────────────────────
export function useActivities(params?: any) {
    return useQuery({
        queryKey: ['activities', params],
        queryFn: () => activityApi.getAll(params),
        staleTime: 30 * 1000,
    });
}

export function useCreateActivity() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (data: any) => activityApi.create(data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['activities'] });
            qc.invalidateQueries({ queryKey: ['opportunities'] });
            qc.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}

// ─── Contacts ─────────────────────────────────────────────────────────────────
export function useContacts(params?: any) {
    return useQuery({
        queryKey: ['contacts', params],
        queryFn: () => contactApi.getAll(params),
        staleTime: 30 * 1000,
    });
}

export function useCreateContact() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (data: any) => contactApi.create(data),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['contacts'] }),
    });
}

// ─── Leads ────────────────────────────────────────────────────────────────────
export function useLeads(params?: any) {
    return useQuery({
        queryKey: ['leads', params],
        queryFn: () => leadApi.getAll(params),
        staleTime: 30 * 1000,
    });
}

export function useCreateLead() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (data: any) => leadApi.create(data),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['leads'] }),
    });
}

export function useConvertLead() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data?: any }) => leadApi.convert(id, data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['leads'] });
            qc.invalidateQueries({ queryKey: ['accounts'] });
            qc.invalidateQueries({ queryKey: ['contacts'] });
            qc.invalidateQueries({ queryKey: ['opportunities'] });
            qc.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}

// ─── Orders ───────────────────────────────────────────────────────────────────
export function useOrders(params?: any) {
    return useQuery({
        queryKey: ['orders', params],
        queryFn: () => orderApi.getAll(params),
        staleTime: 30 * 1000,
    });
}

export function useCreateOrder() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (data: any) => orderApi.create(data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['orders'] });
            qc.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}

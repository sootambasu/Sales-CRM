import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { workflowApi } from '../services/api';

export function useWorkflows(params?: any) {
    return useQuery({
        queryKey: ['workflows', params],
        queryFn: () => workflowApi.getAll(params),
        staleTime: 30 * 1000,
    });
}

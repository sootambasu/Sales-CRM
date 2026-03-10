import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reportApi } from '../services/api';

export function useReports(params?: any) {
    return useQuery({
        queryKey: ['reports', params],
        queryFn: () => reportApi.getReports(params),
        staleTime: 30 * 1000,
    });
}

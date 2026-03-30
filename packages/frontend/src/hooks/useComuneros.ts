import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as comuneroService from '../services/comunero.service';

export function useComuneros(params?: Record<string, string | number | boolean>) {
  return useQuery({
    queryKey: ['comuneros', params],
    queryFn: () => comuneroService.getComuneros(params),
  });
}

export function useComunero(id: string) {
  return useQuery({
    queryKey: ['comuneros', id],
    queryFn: () => comuneroService.getComunero(id),
    enabled: !!id,
  });
}

export function useCreateComunero() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: comuneroService.createComunero,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comuneros'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
    },
  });
}

export function useUpdateComunero() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & Record<string, unknown>) =>
      comuneroService.updateComunero(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comuneros'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
    },
  });
}

export function useDeleteComunero() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: comuneroService.deleteComunero,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comuneros'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
    },
  });
}

export function useStats(territoryId?: string) {
  return useQuery({
    queryKey: ['stats', territoryId],
    queryFn: () => comuneroService.getStats(territoryId),
  });
}

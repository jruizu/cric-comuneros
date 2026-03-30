import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as territoryService from '../services/territory.service';

export function useTerritories(params?: Record<string, string | number>) {
  return useQuery({
    queryKey: ['territories', params],
    queryFn: () => territoryService.getTerritories(params),
  });
}

export function useTerritory(id: string) {
  return useQuery({
    queryKey: ['territories', id],
    queryFn: () => territoryService.getTerritory(id),
    enabled: !!id,
  });
}

export function useCreateTerritory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: territoryService.createTerritory,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['territories'] }),
  });
}

export function useUpdateTerritory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string; name?: string; description?: string }) =>
      territoryService.updateTerritory(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['territories'] }),
  });
}

export function useDeleteTerritory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: territoryService.deleteTerritory,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['territories'] }),
  });
}

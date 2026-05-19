'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { createLegalEntity, listLegalEntities } from './legal-entity.api';

export function useLegalEntitiesList(enabled = true) {
  return useQuery({
    queryKey: ['legal-entities'],
    queryFn: listLegalEntities,
    enabled,
  });
}

export function useCreateLegalEntity() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createLegalEntity,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['legal-entities'] });
    },
  });
}

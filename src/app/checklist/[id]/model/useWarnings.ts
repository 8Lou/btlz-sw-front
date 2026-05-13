'use client';

import { useQuery } from '@tanstack/react-query';
import { getWbWarnings } from '@/api/api';

export const warningsQueryKeys = {
  all: ['wb-warnings'] as const,
  byNmId: (workspaceId: number, nmId: number) =>
    [...warningsQueryKeys.all, workspaceId, nmId] as const,
};

export function useWarnings(workspaceId: number, nmId: number) {
  return useQuery({
    queryKey: warningsQueryKeys.byNmId(workspaceId, nmId),
    queryFn: () => getWbWarnings(workspaceId, nmId),
    enabled: !!workspaceId && !!nmId,
  });
}

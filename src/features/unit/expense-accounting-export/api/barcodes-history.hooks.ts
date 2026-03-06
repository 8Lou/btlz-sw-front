'use client';
import { useQuery } from '@tanstack/react-query';
import { barcodesHistory } from './barcodes-history.api';

export const expenseQueryKeys = {
  all: ['wb-unit-barcodes-history'] as const,
  history: (workspaceId: number | null) => [...expenseQueryKeys.all, workspaceId] as const,
};

export const useExpenseAccountingHistory = (workspaceId: number | null) => {
  return useQuery({
    queryKey: expenseQueryKeys.history(workspaceId),
    queryFn: async () => {
      if (workspaceId === null) {
        return [];
      }
      const barcodes = await barcodesHistory(workspaceId);
      return barcodes;
    },
    enabled: !!workspaceId,
  });
};

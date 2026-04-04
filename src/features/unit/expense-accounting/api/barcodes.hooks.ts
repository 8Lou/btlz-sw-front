'use client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { USE_BARCODES_REAL_API } from '../config/feature-flag';
import type { WbBarcodeCreateDTO } from '../model/barcode.types';
import { ExpenseMapperService } from '../model/mapper';
import { WbBarcodesRealApi } from './barcodes.api';
import { WbBarcodesMockApi } from './barcodes.mock.api';

const BarcodesApi = USE_BARCODES_REAL_API ? WbBarcodesRealApi : WbBarcodesMockApi;
export const wbUnitBarcodesApi = new BarcodesApi();

export const expenseQueryKeys = {
  all: ['wb-unit-barcodes'] as const,
  detail: (workspaceId: number, nmId: number) =>
    [...expenseQueryKeys.all, workspaceId, nmId] as const,
};

export const useExpenseAccountingDetail = (workspaceId: number, nmId: number) => {
  return useQuery({
    queryKey: expenseQueryKeys.detail(workspaceId, nmId),
    queryFn: async () => {
      const barcodes = await wbUnitBarcodesApi.get(workspaceId, [nmId]);
      return {
        items: ExpenseMapperService.apiToRecords(barcodes[0].dates),
        occupiedDates: barcodes[0].occupiedDates,
      };
    },
    enabled: !!workspaceId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useCreateExpenseAccounting = (workspaceId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: WbBarcodeCreateDTO) => wbUnitBarcodesApi.create(workspaceId, data),
    onSuccess: (data, variables) => {
      const queryKey = expenseQueryKeys.detail(workspaceId, variables.nmId);
      if (data?.dates) {
        queryClient.setQueryData(queryKey, {
          items: ExpenseMapperService.apiToRecords(data.dates),
          occupiedDates: data.occupiedDates ?? [],
        });
      } else {
        queryClient.invalidateQueries({ queryKey });
      }
    },
  });
};

export const useDeleteExpenseAccounting = (workspaceId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ nmId, entryDate }: { nmId: number; entryDate: string }) =>
      wbUnitBarcodesApi.delete(workspaceId, nmId, entryDate),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: expenseQueryKeys.detail(workspaceId, variables.nmId),
      });
    },
  });
};

import { useEffect } from 'react';
import { useCellOptimisticStore } from '../store/cellOptimisticStore';

interface UseResetCellOptimisticStoreOnContextChangeParams {
  workspaceId?: number;
  month: number;
  year: number;
}

export function useResetCellOptimisticStoreOnContextChange({
  workspaceId,
  month,
  year,
}: UseResetCellOptimisticStoreOnContextChangeParams): void {
  useEffect(() => {
    useCellOptimisticStore.getState().reset();

    return () => {
      useCellOptimisticStore.getState().reset();
    };
  }, [workspaceId, month, year]);
}

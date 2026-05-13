import { getUnitData } from '@/api';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';
import { useCallback } from 'react';

export const useRefetchRow = (
  patchRow: (nmId: string | number, patch: Record<string, unknown>) => void,
) => {
  const workspaceId = useWorkspaceId() ?? NaN;

  if (!Number.isFinite(workspaceId) || workspaceId <= 0) {
    throw new Error('Workspace id is required for refetching unitRow');
  }

  return useCallback(
    async (nmId: number | string) => {
      try {
        const res = await getUnitData(workspaceId, [], 1, 1, {
          nmId: [String(nmId)],
          vendorCode: '',
          brand: '',
          subjectName: '',
          tags: '',
          gluing: '',
          cabinet: '',
          abc: '',
        });
        const updatedRow = res.data[0];

        if (updatedRow) {
          patchRow(nmId, updatedRow as unknown as Record<string, unknown>);
        }
      } catch (error) {
        console.warn('[ExpenseAccountingRow] Failed to refetch row after recalculation:', error);
      }
    },
    [workspaceId, patchRow],
  );
};

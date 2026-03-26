import { getUnitData } from '@/api';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';
import { ExpenseAccounting } from '@/features/unit/expense-accounting';
import { useUnitCalcSignal } from '@/features/unit/expense-accounting/socket-processing';
import { UnitStatusType } from '@/features/unit/expense-accounting/socket-processing/types';
import { Row } from '@tanstack/react-table';
import { useCallback, useContext, useState } from 'react';
import { UnitRow } from '@/app/unit/[id]/model';
import useExpenseAccountingStore from '@/app/unit/[id]/model/useExpenseAccountingStore';
import { UnitDataContext } from '@/app/unit/[id]/model/dataContext';

export default function ExpenseAccountingRow({ row }: { row: Row<UnitRow> }) {
  const { close } = useExpenseAccountingStore();
  const workspaceId = useWorkspaceId();
  const { statuses, isConnected } = useUnitCalcSignal([workspaceId].filter(Boolean) as number[]);
  const [hasDraftChanges, setHasDraftChanges] = useState(false);
  const { patchRow } = useContext(UnitDataContext);

  const handleClose = useCallback(() => {
    if (hasDraftChanges) {
      if (!confirm('Есть не сохраненные изменения. Вы уверены, что хотите закрыть?')) return;
    }
    close();
  }, [close, hasDraftChanges]);

  const handleMutationSuccess = useCallback(
    async (nmId: number) => {
      if (!workspaceId) return;
      try {
        const res = await getUnitData(workspaceId, [], 1, 1, {
          nmId: [String(nmId)],
          vendorCode: '',
          brand: '',
          subjectName: '',
          tags: '',
          gluing: '',
        });
        const updatedRow = res.data[0];
        if (updatedRow) {
          patchRow(nmId, updatedRow as unknown as Record<string, unknown>);
        }
      } catch (error) {
        console.warn('[ExpenseAccountingRow] Failed to refetch row after mutation:', error);
      }
    },
    [workspaceId, patchRow],
  );

  if (!workspaceId) return null;

  return (
    <div className="h-full overflow-auto border-t border-b border-gray-300">
      <ExpenseAccounting
        nmId={row.original.nmId}
        workspaceId={workspaceId}
        productOptions={row.original.barcodes || []}
        onClose={handleClose}
        onHasDraftChanges={setHasDraftChanges}
        onMutationSuccess={handleMutationSuccess}
        disabled={!isConnected || statuses[row.original.nmId]?.status === UnitStatusType.PROCESSING}
      />
    </div>
  );
}

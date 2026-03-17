import { useWorkspaceId } from '@/contexts/WorkspaceContext';
import { ExpenseAccounting } from '@/features/unit/expense-accounting';
import { useUnitCalcSignal } from '@/features/unit/expense-accounting/socket-processing';
import { UnitStatusType } from '@/features/unit/expense-accounting/socket-processing/types';
import { Row } from '@tanstack/react-table';
import { useCallback, useState } from 'react';
import { UnitRow } from '@/app/unit/[id]/model';
import useExpenseAccountingStore from '@/app/unit/[id]/model/useExpenseAccountingStore';

export default function ExpenseAccountingRow({ row }: { row: Row<UnitRow> }) {
  const { close } = useExpenseAccountingStore();
  const workspaceId = useWorkspaceId();
  const { statuses, isConnected } = useUnitCalcSignal([workspaceId].filter(Boolean) as number[]);
  const [hasDraftChanges, setHasDraftChanges] = useState(false);

  const handleClose = useCallback(() => {
    if (hasDraftChanges) {
      if (!confirm('Есть не сохраненные изменения. Вы уверены, что хотите закрыть?')) return;
    }
    close();
  }, [close, hasDraftChanges]);

  if (!workspaceId) return null;

  return (
    <div className="h-full overflow-auto border-t border-b border-gray-300">
      <ExpenseAccounting
        nmId={row.original.nmId}
        workspaceId={workspaceId}
        productOptions={row.original.barcodes || []}
        onClose={handleClose}
        onHasDraftChanges={setHasDraftChanges}
        disabled={!isConnected || statuses[row.original.nmId]?.status === UnitStatusType.PROCESSING}
      />
    </div>
  );
}

//TODO: 945295310106e7ffda6b8caf0fe021487a7d0b6b - hotfix rewrite after demo

import { useWorkspaceId } from '@/contexts/WorkspaceContext';
import { ExpenseAccounting } from '@/features/unit/expense-accounting';
import { useUnitCalcSignal } from '@/features/unit/expense-accounting/socket-processing';
import { UnitStatusType } from '@/features/unit/expense-accounting/socket-processing/types';
import { Row } from '@tanstack/react-table';
import { useCallback, useContext, useEffect, useState } from 'react';
import { UnitRow } from '@/app/unit/[id]/model';
import useExpenseAccountingStore from '@/app/unit/[id]/model/useExpenseAccountingStore';
import { UnitDataContext } from '@/app/unit/[id]/model/dataContext';
import { useQueryClient } from '@tanstack/react-query';
import { expenseQueryKeys } from '@/features/unit/expense-accounting/api/barcodes.hooks';
import { useRefetchRow } from '../model/useRefetchRow';

export default function ExpenseAccountingRow({ row }: { row: Row<UnitRow> }) {
  const { close } = useExpenseAccountingStore();
  const workspaceId = useWorkspaceId();
  const { statuses, isConnected } = useUnitCalcSignal([workspaceId].filter(Boolean) as number[]);
  const [hasDraftChanges, setHasDraftChanges] = useState(false);
  const [pendingRefreshMarker, setPendingRefreshMarker] = useState<string | null>(null);
  const [hasSeenRecalcStart, setHasSeenRecalcStart] = useState(false);
  const { patchRow } = useContext(UnitDataContext);
  const statusKey = workspaceId ? `${workspaceId}-${row.original.nmId}` : '';
  const currentStatus = statusKey ? statuses[statusKey] : undefined;
  const currentStatusMarker = `${currentStatus?.calcId ?? ''}|${currentStatus?.date ?? ''}`;
  const queryClient = useQueryClient();
  const refetchRow = useRefetchRow(patchRow);

  const handleClose = useCallback(() => {
    if (hasDraftChanges) {
      if (!confirm('Есть не сохраненные изменения. Вы уверены, что хотите закрыть?')) return;
    }
    close();
  }, [close, hasDraftChanges]);

  const handleMutationSuccess = useCallback(
    (nmId: number) => {
      if (nmId !== row.original.nmId) return;
      setPendingRefreshMarker(currentStatusMarker);
      setHasSeenRecalcStart(false);
    },
    [currentStatusMarker, row.original.nmId],
  );

  useEffect(() => {
    if (
      currentStatus?.status &&
      [UnitStatusType.DONE, UnitStatusType.SKIPPED].includes(currentStatus?.status)
    ) {
      queryClient.invalidateQueries({
        // TODO: Тут невозможно, чтобы workspaceId был пуст. После рефакторинга
        // должно быть так, что workspaceId в принципе никогда не может быть пустым,
        // поэтому пока костыль через !
        queryKey: expenseQueryKeys.detail(workspaceId!, row.original.nmId),
      });
      return;
    }
  }, [queryClient, row.original.nmId, workspaceId, currentStatus?.status]);

  useEffect(() => {
    if (pendingRefreshMarker === null) return;

    const hasNewMarker = currentStatusMarker !== pendingRefreshMarker;

    const startedRecalc =
      hasSeenRecalcStart ||
      hasNewMarker ||
      currentStatus?.status === UnitStatusType.QUEUE ||
      currentStatus?.status === UnitStatusType.PROCESSING ||
      currentStatus?.status === UnitStatusType.COMPLETED;

    if (startedRecalc && !hasSeenRecalcStart) {
      setHasSeenRecalcStart(true);
    }

    if (!startedRecalc) return;

    if (
      currentStatus?.status &&
      [UnitStatusType.DONE, UnitStatusType.SKIPPED].includes(currentStatus?.status)
    ) {
      void refetchRow(row.original.nmId);
      setPendingRefreshMarker(null);
      setHasSeenRecalcStart(false);

      return;
    }

    if (
      currentStatus?.status === UnitStatusType.FAILED ||
      currentStatus?.status === UnitStatusType.SKIPPED
    ) {
      setPendingRefreshMarker(null);
      setHasSeenRecalcStart(false);
    }
  }, [
    currentStatus?.status,
    currentStatusMarker,
    hasSeenRecalcStart,
    pendingRefreshMarker,
    refetchRow,
    row.original.nmId,
  ]);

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
        disabled={!isConnected || currentStatus?.status === UnitStatusType.PROCESSING}
      />
    </div>
  );
}

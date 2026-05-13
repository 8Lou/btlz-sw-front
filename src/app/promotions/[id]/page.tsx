'use client';

import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import React, { useState } from 'react';
import { Button } from '@/shared/ui/button';
import PlusIcon from '@/icons/PlusIcon';
import { TableStartScreen } from '@/shared/ui/table-start-screen';
import { PromotionTable } from '@/app/promotions/[id]/ui/PromotionTable';
import { PromotionRow } from '@/app/promotions/[id]/types';
import {
  getCoreRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from '@tanstack/react-table';
import { getPromotionColumns } from '@/app/promotions/[id]/columns';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';
import { usePromotionsTable } from '@/app/promotions/[id]/model/usePromotionsTable';
import { createEmptyLastDefaultColumn } from '@/widgets/table/sorting';

export default function PromotionsPage() {
  const workspaceId = useWorkspaceId();
  const [sorting, setSorting] = useState<SortingState>([]);
  const {
    tableData,
    hasRows,
    draftRow,
    rowPinning,
    isLoading,
    createDraftRow,
    changeDraftRow,
    closeDraftRow,
    confirmDraftRow,
    upsertRow,
    deleteRow,
    setRowPinning,
  } = usePromotionsTable(workspaceId);
  const showStartScreen = !isLoading && !hasRows;

  const table = useReactTable({
    data: tableData,
    columns: getPromotionColumns({
      onUpsert: upsertRow,
      onDelete: deleteRow,
    }),
    defaultColumn: createEmptyLastDefaultColumn<PromotionRow>(),
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getRowId: (row: PromotionRow) => row.id ?? row.sid ?? 'promotion-row',
    enableRowPinning: (row) => row.original.sid === 'draft-promotion-row',
    state: { rowPinning, sorting },
    onRowPinningChange: setRowPinning,
    onSortingChange: setSorting,
  });

  return (
    <LayoutTablePage>
      <LayoutTablePage.Header>Раздачи</LayoutTablePage.Header>
      <LayoutTablePage.Content>
        <div className="py-3 px-4 flex gap-4 border-b border-b-gray-400">
          <Button className="w-38" size="sm" onClick={createDraftRow} disabled={Boolean(draftRow)}>
            <PlusIcon />
            <span className="ml-1.5 text-xs font-medium">Добавить раздачи</span>
          </Button>
        </div>

        <div className="overflow-hidden flex-1 flex flex-col min-h-0">
          <div className="relative flex flex-1 flex-col min-h-0">
            <PromotionTable
              table={table}
              isLoading={isLoading}
              draftRow={draftRow}
              workspaceId={workspaceId}
              onDraftCancel={closeDraftRow}
              onDraftChange={changeDraftRow}
              onDraftConfirm={confirmDraftRow}
            />
            {showStartScreen ? (
              <TableStartScreen
                message="У вас пока нет добавленных раздач"
                buttonLabel="Добавить раздачи"
                onButtonClick={createDraftRow}
                isButtonDisabled={Boolean(draftRow)}
              />
            ) : null}
          </div>
        </div>
      </LayoutTablePage.Content>
    </LayoutTablePage>
  );
}

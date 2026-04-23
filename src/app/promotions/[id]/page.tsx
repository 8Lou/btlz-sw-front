'use client';
import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import React, { useState } from 'react';
import { Button } from '@/shared/ui/button';
import PlusIcon from '@/icons/PlusIcon';
import Spinner from '@/shared/ui/spinner/Spinner';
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

export default function PromotionsPage() {
  const workspaceId = useWorkspaceId();
  const [sorting, setSorting] = useState<SortingState>([]);
  const {
    tableData,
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

  const table = useReactTable({
    data: tableData,
    columns: getPromotionColumns({
      onUpsert: upsertRow,
      onDelete: deleteRow,
    }),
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
            <span className="ml-1.5 text-xs font-medium">Добавить раздачу</span>
          </Button>
        </div>

        <div className="overflow-hidden flex-1 flex flex-col min-h-0">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <Spinner />
            </div>
          ) : (
            <PromotionTable
              table={table}
              draftRow={draftRow}
              workspaceId={workspaceId}
              onDraftCancel={closeDraftRow}
              onDraftChange={changeDraftRow}
              onDraftConfirm={confirmDraftRow}
            />
          )}
        </div>
      </LayoutTablePage.Content>
    </LayoutTablePage>
  );
}

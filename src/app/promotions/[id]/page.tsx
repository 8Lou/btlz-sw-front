'use client';
import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import React from 'react';
import { Button } from '@/shared/ui/button';
import PlusIcon from '@/icons/PlusIcon';
import Spinner from '@/shared/ui/spinner/Spinner';
import { ImportButton } from '@/shared/ui/import-export/ImportButton';
import { ExportButton } from '@/shared/ui/import-export/ExportButton';
import { PromotionTable } from '@/app/promotions/[id]/ui/PromotionTable';
import { PromotionRow } from '@/app/promotions/[id]/types';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { getPromotionColumns } from '@/app/promotions/[id]/columns';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';
import { usePromotionsTable } from '@/app/promotions/[id]/model/usePromotionsTable';

export default function PromotionsPage() {
  const workspaceId = useWorkspaceId();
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

  const handleExport = () => {
    // TODO: Implement
  };

  const handleImport = async () => {
    // TODO: Implement
  };

  const table = useReactTable({
    data: tableData,
    columns: getPromotionColumns({
      onUpsert: upsertRow,
      onDelete: deleteRow,
    }),
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row: PromotionRow) => row.id ?? row.sid ?? 'promotion-row',
    enableRowPinning: (row) => row.original.sid === 'draft-promotion-row',
    state: { rowPinning },
    onRowPinningChange: setRowPinning,
  });

  return (
    <LayoutTablePage>
      <div className="px-4 pb-2.5 h-full flex flex-col">
        <h1 className="pageHeader mt-5">Раздачи</h1>

        <div className="flex-1 h-full flex flex-col min-h-0">
          <div className="relative mt-1.25 border border-gray-600 rounded-[9px] h-full overflow-hidden flex flex-col min-h-0">
            <div className="py-3 px-4 flex gap-4 border-b border-b-gray-300">
              <Button
                className="w-38"
                size="sm"
                onClick={createDraftRow}
                disabled={Boolean(draftRow)}
              >
                <PlusIcon />
                <span className="ml-1.5 text-xs font-medium">Добавить раздачу</span>
              </Button>
              <ExportButton onExport={handleExport} />
              <ImportButton onImport={handleImport} />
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
          </div>
        </div>
      </div>
    </LayoutTablePage>
  );
}

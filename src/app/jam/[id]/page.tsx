'use client';
import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import React, { useMemo } from 'react';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';
import { JamHeaderFilters } from '@/app/jam/[id]/ui/JamHeaderFilters';
import { useJamFilters } from '@/app/jam/[id]/model/useJamFilters';
import { JamTable } from '@/app/jam/[id]/ui/JamTable';
import { type WbJamRowDto } from '@/api/model/wb-jam.types';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { getJamColumns, JAM_CLUSTER_COLUMN_ID } from '@/app/jam/[id]/columns';

export default function JamPage() {
  const workspaceId = useWorkspaceId();
  const {
    selectedFromDate,
    selectedToDate,
    minDate,
    maxDate,
    handleDateFromChange,
    handleDateToChange,
    handlePresetChange,
  } = useJamFilters(workspaceId);

  const rows = useMemo<WbJamRowDto[]>(() => [], []);
  const columns = useMemo(() => getJamColumns(), []);

  const table = useReactTable({
    data: rows,
    columns,
    getCoreRowModel: getCoreRowModel(),
    initialState: {
      columnPinning: { left: [JAM_CLUSTER_COLUMN_ID] },
    },
  });

  return (
    <LayoutTablePage>
      <div className="px-4 pb-2.5 h-full flex flex-col">
        <h1 className="pageHeader mt-5">Джем</h1>
        <div className="flex-1 h-full flex flex-col min-h-0">
          <div className="relative mt-1.25 border border-gray-600 rounded-[9px] h-full overflow-hidden flex flex-col min-h-0">
            <JamHeaderFilters
              dateFrom={selectedFromDate}
              dateTo={selectedToDate}
              minDate={minDate ?? undefined}
              maxDate={maxDate ?? undefined}
              onDateFromChange={handleDateFromChange}
              onDateToChange={handleDateToChange}
              onPresetChange={handlePresetChange}
            />
            <div className="overflow-hidden flex-1 flex flex-col min-h-0">
              <JamTable table={table} className="flex-1 min-h-0" />
            </div>
          </div>
        </div>
      </div>
    </LayoutTablePage>
  );
}

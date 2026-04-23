'use client';
import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import React, { useEffect, useMemo, useState } from 'react';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';
import { JamHeaderFilters } from '@/app/jam/[id]/ui/JamHeaderFilters';
import { useJamFilters } from '@/app/jam/[id]/model/useJamFilters';
import { useJamSorting } from '@/app/jam/[id]/model/useJamSorting';
import { JamTable } from '@/app/jam/[id]/ui/JamTable';
import { type WbJamRowDto } from '@/api/model/wb-jam.types';
import {
  getCoreRowModel,
  getSortedRowModel,
  type RowSelectionState,
  useReactTable,
} from '@tanstack/react-table';
import { getJamColumns, JAM_CLUSTER_COLUMN_ID } from '@/app/jam/[id]/columns';
import { getWbJamData } from '@/api/wb-jam.api';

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
    dateFrom,
    dateTo,
    selectedNmIdNumber,
  } = useJamFilters(workspaceId);
  const { sorting, setSorting } = useJamSorting();

  const [rows, setRows] = useState<WbJamRowDto[]>([]);
  const [summary, setSummary] = useState<WbJamRowDto | null>(null);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const columns = useMemo(() => getJamColumns(rows), [rows]);

  useEffect(() => {
    if (!workspaceId || !selectedNmIdNumber || !dateFrom || !dateTo) {
      setRows([]);
      setSummary(null);
      setRowSelection({});
      return;
    }

    let cancelled = false;
    setRowSelection({});

    getWbJamData(workspaceId, selectedNmIdNumber, dateFrom, dateTo)
      .then((response) => {
        if (cancelled) return;
        setRows(response.rows);
        setSummary(response.summary);
      })
      .catch((error) => {
        if (cancelled) return;
        console.error(error);
        setRows([]);
        setSummary(null);
      });

    return () => {
      cancelled = true;
    };
  }, [workspaceId, selectedNmIdNumber, dateFrom, dateTo]);

  const table = useReactTable({
    data: rows,
    columns,
    enableRowSelection: true,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      rowSelection,
    },
    meta: {
      summary: summary ?? undefined,
    },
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

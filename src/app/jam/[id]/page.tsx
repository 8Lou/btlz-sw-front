'use client';

import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
import { useRequestErrorToast } from '@/hooks/useRequestErrorToast';
import { createEmptyLastDefaultColumn } from '@/widgets/table/sorting';

type RequestStatus = 'idle' | 'loading' | 'success' | 'error';

export default function JamPage() {
  const workspaceId = useWorkspaceId();
  const handleRequestError = useRequestErrorToast();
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
  const [requestStatus, setRequestStatus] = useState<RequestStatus>('idle');
  const columns = useMemo(() => getJamColumns(rows), [rows]);
  const hasRequestParams =
    workspaceId != null && selectedNmIdNumber != null && dateFrom != null && dateTo != null;

  useEffect(() => {
    if (!hasRequestParams) {
      setRows([]);
      setSummary(null);
      setRowSelection({});
      setRequestStatus('idle');

      return;
    }

    let cancelled = false;
    const currentWorkspaceId = workspaceId;
    const currentNmId = selectedNmIdNumber;
    const currentDateFrom = dateFrom;
    const currentDateTo = dateTo;

    if (!currentWorkspaceId || !currentNmId || !currentDateFrom || !currentDateTo) {
      setRequestStatus('idle');

      return;
    }

    setRowSelection({});
    setRequestStatus('loading');

    getWbJamData(currentWorkspaceId, currentNmId, currentDateFrom, currentDateTo)
      .then((response) => {
        if (cancelled) return;

        setRows(response.rows);
        setSummary(response.summary);
        setRequestStatus('success');
      })
      .catch((error) => {
        if (cancelled) return;

        handleRequestError(error, 'Не удалось загрузить данные джема');
        setRows([]);
        setSummary(null);
        setRequestStatus('error');
      });

    return () => {
      cancelled = true;
    };
  }, [hasRequestParams, workspaceId, selectedNmIdNumber, dateFrom, dateTo, handleRequestError]);

  const table = useReactTable({
    data: rows,
    columns,
    defaultColumn: createEmptyLastDefaultColumn<WbJamRowDto>(),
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

  const showEmptyState = requestStatus === 'success' && rows.length === 0;

  // Выделение строки кластера из поповера «План действий». Поведение
  // совпадает с обычным кликом по ячейке: сбрасываем прошлый выбор и
  // выделяем найденную строку. По умолчанию react-table использует индекс
  // строки в качестве id (getRowId не задан).
  const handleSelectCluster = useCallback(
    (textCluster: string) => {
      const rowIndex = rows.findIndex((row) => row.textCluster === textCluster);

      if (rowIndex < 0) return;

      setRowSelection({ [String(rowIndex)]: true });
    },
    [rows],
  );

  return (
    <LayoutTablePage>
      <LayoutTablePage.Header>Джем</LayoutTablePage.Header>
      <LayoutTablePage.Content>
        <JamHeaderFilters
          dateFrom={selectedFromDate}
          dateTo={selectedToDate}
          minDate={minDate ?? undefined}
          maxDate={maxDate ?? undefined}
          rows={rows}
          summary={summary}
          onDateFromChange={handleDateFromChange}
          onDateToChange={handleDateToChange}
          onPresetChange={handlePresetChange}
          onSelectCluster={handleSelectCluster}
        />

        <div className="relative overflow-hidden flex-1 flex flex-col min-h-0">
          <JamTable
            table={table}
            className="flex-1 min-h-0"
            isLoading={requestStatus === 'loading'}
          />
          {showEmptyState && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 top-22.5 z-10 flex items-center justify-center text-sm text-gray-700">
              Нет данных по товару
            </div>
          )}
        </div>
      </LayoutTablePage.Content>
    </LayoutTablePage>
  );
}

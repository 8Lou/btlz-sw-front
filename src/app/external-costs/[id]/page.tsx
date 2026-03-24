'use client';

import {
  createExternalCost,
  getExternalCostsData,
  updateExternalCost,
} from '@/app/external-costs/[id]/api/externalCosts.api';
import PlusIcon from '@/icons/PlusIcon';
import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import Spinner from '@/shared/ui/spinner/Spinner';
import { Button } from '@/shared/ui/button';
import {
  getCoreRowModel,
  getSortedRowModel,
  type ColumnDef,
  type PaginationState,
  type RowPinningState,
  type SortingState,
  useReactTable,
} from '@tanstack/react-table';
import { useParams } from 'next/navigation';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getExternalCostsColumns } from '@/app/external-costs/[id]/columns';
import type { ExternalCostRow } from '@/app/external-costs/[id]/types';
import ExternalCostsTable from '@/app/external-costs/[id]/ui/ExternalCostsTable';
import { parseRouteParam } from '@/utils/webUtils';
import type { ExternalCostUpdatePayload } from '@/app/external-costs/[id]/api/externalCosts.api';
import { preserveRowsOrder } from '@/app/external-costs/[id]/utils/preserveRowsOrder';

const DRAFT_ROW_ID = 'draft-external-cost-row';

export default function ExternalCostsPage() {
  const params = useParams();
  const workspaceId = parseRouteParam(params?.id) ?? null;

  const [rows, setRows] = useState<ExternalCostRow[]>([]);
  const [draftRow, setDraftRow] = useState<ExternalCostRow | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const rowsRef = useRef(rows);
  rowsRef.current = rows;

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 20,
  });
  const [total, setTotal] = useState<number | null>(null);

  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowPinning, setRowPinning] = useState<RowPinningState>({});
  const sortingRef = useRef(sorting);
  sortingRef.current = sorting;
  const lastKnownOrderRef = useRef<Record<string, number>>({});

  const fetchData = useCallback(async () => {
    if (!workspaceId || Number.isNaN(workspaceId)) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);

      const keepOrder = sortingRef.current.length === 0;
      if (keepOrder) {
        lastKnownOrderRef.current = Object.fromEntries(
          rowsRef.current.map((r, idx) => [String(r.id), idx]),
        );
      }

      const normalized = await getExternalCostsData(workspaceId);
      const nextItems = normalized.items ?? [];

      if (keepOrder) {
        setRows(preserveRowsOrder(nextItems, lastKnownOrderRef.current));
      } else {
        setRows(nextItems);
      }
      setTotal(typeof normalized.total === 'number' ? normalized.total : null);

      if (typeof normalized.page === 'number' && typeof normalized.limit === 'number') {
        setPagination({
          pageIndex: Math.max(0, normalized.page - 1),
          pageSize: normalized.limit,
        });
      }
    } catch {
      setRows([]);
      setTotal(null);
    } finally {
      setIsLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDeleteRow = useCallback(
    async (_row: ExternalCostRow) => {
      if (!workspaceId || Number.isNaN(workspaceId)) return;

      try {
        setIsLoading(true);
        await fetchData();
      } catch (e) {
        console.error(e instanceof Error ? e.message : 'Ошибка загрузки');
      } finally {
        setIsLoading(false);
      }
    },
    [workspaceId, fetchData],
  );

  const handleUpsertRow = useCallback(
    async (row: ExternalCostRow, updates: Partial<ExternalCostRow>) => {
      if (!workspaceId || Number.isNaN(workspaceId)) return;

      try {
        const payload: ExternalCostUpdatePayload = {};
        if (Object.prototype.hasOwnProperty.call(updates, 'source'))
          payload.source = updates.source;
        if (Object.prototype.hasOwnProperty.call(updates, 'dateIntegration'))
          payload.dateIntegration = updates.dateIntegration;
        if (Object.prototype.hasOwnProperty.call(updates, 'dateEnd'))
          payload.dateEnd = updates.dateEnd;
        if (Object.prototype.hasOwnProperty.call(updates, 'costs')) payload.costs = updates.costs;
        if (Object.prototype.hasOwnProperty.call(updates, 'comment'))
          payload.comment = updates.comment;

        await updateExternalCost(row.id, workspaceId, payload);
        await fetchData();
      } catch (e) {
        console.error(e instanceof Error ? e.message : 'Ошибка сохранения');
      }
    },
    [workspaceId, fetchData],
  );

  const handleCreateDraftRow = useCallback(() => {
    setDraftRow((current) => {
      if (current) return current;

      return {
        id: DRAFT_ROW_ID,
        isDraft: true,
        nmId: null,
        title: null,
        vendorCode: null,
        source: '',
        dateIntegration: '',
        dateEnd: '',
        costs: null,
        comment: null,
        sid: null,
      };
    });
    setRowPinning({ top: [DRAFT_ROW_ID] });
  }, []);

  const handleDraftClose = useCallback(() => {
    setDraftRow(null);
    setRowPinning({});
  }, []);

  const handleDraftChange = useCallback((updates: Partial<ExternalCostRow>) => {
    setDraftRow((current) => (current ? { ...current, ...updates } : current));
  }, []);

  const handleDraftConfirm = useCallback(async () => {
    if (!workspaceId || Number.isNaN(workspaceId) || !draftRow) return;

    const hasValidDateRange =
      !draftRow.dateIntegration ||
      !draftRow.dateEnd ||
      draftRow.dateEnd >= draftRow.dateIntegration;

    const isDraftValid =
      typeof draftRow.nmId === 'number' &&
      !Number.isNaN(draftRow.nmId) &&
      Boolean(draftRow.source?.trim()) &&
      Boolean(draftRow.dateIntegration) &&
      Boolean(draftRow.dateEnd) &&
      hasValidDateRange &&
      typeof draftRow.costs === 'number' &&
      !Number.isNaN(draftRow.costs);

    if (!isDraftValid) return;

    try {
      setIsLoading(true);

      await createExternalCost(workspaceId, {
        nmId: draftRow.nmId,
        source: draftRow.source,
        dateIntegration: draftRow.dateIntegration,
        dateEnd: draftRow.dateEnd,
        costs: draftRow.costs,
      });

      handleDraftClose();
      await fetchData();
    } catch (e) {
      console.error(e instanceof Error ? e.message : 'Ошибка создания');
    } finally {
      setIsLoading(false);
    }
  }, [workspaceId, draftRow, handleDraftClose, fetchData]);

  const tableData = useMemo(() => (draftRow ? [draftRow, ...rows] : rows), [draftRow, rows]);

  const columns = useMemo<ColumnDef<ExternalCostRow>[]>(
    () =>
      getExternalCostsColumns({
        workspaceId,
        onDelete: handleDeleteRow,
        onUpsert: handleUpsertRow,
      }),
    [workspaceId, handleDeleteRow, handleUpsertRow],
  );

  const table = useReactTable({
    data: tableData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getRowId: (row) => row.id,
    enableRowPinning: (row) => !!row.original.isDraft,
    state: { pagination, sorting, rowPinning },
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    onRowPinningChange: setRowPinning,
    manualPagination: true,
    pageCount: total && pagination.pageSize ? Math.ceil(total / pagination.pageSize) : undefined,
  });

  return (
    <LayoutTablePage>
      <div className="py-page-padding-y px-4 h-full flex flex-col">
        <h1 className="pageHeader mt-5">Внешние расходы</h1>

        <div className="flex-1 h-full flex flex-col min-h-0">
          <div className="relative mt-1.25 border border-gray-600 rounded-[9px] h-full overflow-hidden flex flex-col min-h-0">
            <div className="py-3 px-4 flex justify-between border-b border-b-gray-300">
              <Button
                className="w-38"
                size="sm"
                onClick={handleCreateDraftRow}
                disabled={Boolean(draftRow)}
              >
                <PlusIcon />
                <span className="ml-1.5 text-xs font-medium">Добавить расходы</span>
              </Button>
            </div>

            <div className="overflow-hidden flex-1 flex flex-col min-h-0">
              {isLoading ? (
                <div className="flex items-center justify-center h-full">
                  <Spinner />
                </div>
              ) : (
                <ExternalCostsTable
                  table={table}
                  className="flex-1 min-h-0"
                  draftRow={draftRow}
                  workspaceId={workspaceId}
                  onDraftChange={handleDraftChange}
                  onDraftConfirm={handleDraftConfirm}
                  onDraftCancel={handleDraftClose}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </LayoutTablePage>
  );
}

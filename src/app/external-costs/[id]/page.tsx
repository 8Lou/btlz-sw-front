'use client';

import {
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
  type SortingState,
  useReactTable,
} from '@tanstack/react-table';
import { useParams } from 'next/navigation';
import React from 'react';
import { getExternalCostsColumns } from '@/app/external-costs/[id]/columns';
import type { ExternalCostRow } from '@/app/external-costs/[id]/types';
import ExternalCostsTable from '@/app/external-costs/[id]/ui/ExternalCostsTable';
import { parseRouteParam } from '@/utils/webUtils';
import type { ExternalCostUpdatePayload } from '@/app/external-costs/[id]/api/externalCosts.api';
import { preserveRowsOrder } from '@/app/external-costs/[id]/utils/preserveRowsOrder';

export default function ExternalCostsPage() {
  const params = useParams();
  const workspaceId = parseRouteParam(params?.id) ?? null;

  const [rows, setRows] = React.useState<ExternalCostRow[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const rowsRef = React.useRef(rows);
  rowsRef.current = rows;

  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: 20,
  });
  const [total, setTotal] = React.useState<number | null>(null);

  const [sorting, setSorting] = React.useState<SortingState>([]);
  const sortingRef = React.useRef(sorting);
  sortingRef.current = sorting;
  const lastKnownOrderRef = React.useRef<Record<string, number>>({});

  const fetchData = React.useCallback(async () => {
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

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDeleteRow = React.useCallback(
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

  const handleUpsertRow = React.useCallback(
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

  const columns = React.useMemo<ColumnDef<ExternalCostRow>[]>(
    () =>
      getExternalCostsColumns({
        workspaceId,
        onDelete: handleDeleteRow,
        onUpsert: handleUpsertRow,
      }),
    [workspaceId, handleDeleteRow, handleUpsertRow],
  );

  const table = useReactTable({
    data: rows,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    state: { pagination, sorting },
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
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
              <Button className="w-38" size="sm">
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
                <ExternalCostsTable table={table} className="flex-1 min-h-0" />
              )}
            </div>
          </div>
        </div>
      </div>
    </LayoutTablePage>
  );
}

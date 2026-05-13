'use client';

import {
  createExternalCost,
  deleteExternalCostById,
  getExternalCostsData,
  updateExternalCost,
} from '@/app/external-costs/[id]/api/externalCosts.api';
import PlusIcon from '@/icons/PlusIcon';
import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import { Button } from '@/shared/ui/button';
import { TableStartScreen } from '@/shared/ui/table-start-screen';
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
import { preserveRowsOrder } from '@/app/external-costs/[id]/utils/preserveRowsOrder';
import {
  buildExternalCostUpdatePayload,
  isExternalCostDraftValid,
  mergeExternalCostRowById,
} from '@/app/external-costs/[id]/utils/upsertRow';
import { useRequestErrorToast } from '@/hooks/useRequestErrorToast';
import { createEmptyLastDefaultColumn } from '@/widgets/table/sorting';

const DRAFT_ROW_ID = 'draft-external-cost-row';

export default function ExternalCostsPage() {
  const params = useParams();
  const workspaceId = parseRouteParam(params?.id) ?? null;
  const handleRequestError = useRequestErrorToast();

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

  const fetchData = useCallback(
    async (options?: { background?: boolean }) => {
      const background = options?.background ?? false;

      if (!workspaceId || Number.isNaN(workspaceId)) {
        setIsLoading(false);

        return;
      }

      try {
        if (!background) {
          setIsLoading(true);
        }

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
      } catch (error) {
        handleRequestError(error, 'Не удалось загрузить внешние расходы');
      } finally {
        if (!background) {
          setIsLoading(false);
        }
      }
    },
    [handleRequestError, workspaceId],
  );

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDeleteRow = useCallback(
    async (row: ExternalCostRow) => {
      if (!workspaceId || Number.isNaN(workspaceId)) return;

      try {
        await deleteExternalCostById(row.id, workspaceId);
        await fetchData({ background: true });
      } catch (error) {
        handleRequestError(error, 'Не удалось удалить внешний расход');
      }
    },
    [workspaceId, fetchData, handleRequestError],
  );

  const handleUpsertRow = useCallback(
    async (row: ExternalCostRow, updates: Partial<ExternalCostRow>) => {
      if (!workspaceId || Number.isNaN(workspaceId)) return;

      const applyRowPatch = (patch: Partial<ExternalCostRow>) =>
        setRows((currentRows) => mergeExternalCostRowById(currentRows, row.id, patch));

      try {
        const payload = buildExternalCostUpdatePayload(updates);
        const updatedRow = await updateExternalCost(row.id, workspaceId, payload);

        applyRowPatch({ ...updatedRow, ...updates });
      } catch (error) {
        await fetchData({ background: true });
        handleRequestError(error, 'Не удалось сохранить изменения');
      }
    },
    [workspaceId, fetchData, handleRequestError],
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
        comment: '',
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

    if (!isExternalCostDraftValid(draftRow)) return;

    try {
      await createExternalCost(workspaceId, {
        nmId: draftRow.nmId,
        source: draftRow.source,
        dateIntegration: draftRow.dateIntegration,
        dateEnd: draftRow.dateEnd,
        costs: draftRow.costs,
        comment: draftRow.comment,
      });

      handleDraftClose();
      await fetchData({ background: true });
    } catch (error) {
      handleRequestError(error, 'Не удалось создать внешний расход');
    }
  }, [workspaceId, draftRow, handleDraftClose, fetchData, handleRequestError]);

  const tableData = useMemo(() => (draftRow ? [draftRow, ...rows] : rows), [draftRow, rows]);
  const hasRows = rows.length > 0;
  const showStartScreen = !isLoading && !hasRows;

  const columns = useMemo<ColumnDef<ExternalCostRow>[]>(
    () =>
      getExternalCostsColumns({
        onDelete: handleDeleteRow,
        onUpsert: handleUpsertRow,
      }),
    [handleDeleteRow, handleUpsertRow],
  );

  const table = useReactTable({
    data: tableData,
    columns,
    defaultColumn: createEmptyLastDefaultColumn<ExternalCostRow>(),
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
      <LayoutTablePage.Header>Внешние расходы</LayoutTablePage.Header>
      <LayoutTablePage.Content>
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
          <div className="relative flex flex-1 flex-col min-h-0">
            <ExternalCostsTable
              table={table}
              className="flex-1 min-h-0"
              isLoading={isLoading}
              draftRow={draftRow}
              workspaceId={workspaceId}
              onDraftChange={handleDraftChange}
              onDraftConfirm={handleDraftConfirm}
              onDraftCancel={handleDraftClose}
            />
            {showStartScreen ? (
              <TableStartScreen
                message="У вас пока нет добавленных внешних расходов"
                buttonLabel="Добавить расходы"
                onButtonClick={handleCreateDraftRow}
                isButtonDisabled={Boolean(draftRow)}
              />
            ) : null}
          </div>
        </div>
      </LayoutTablePage.Content>
    </LayoutTablePage>
  );
}

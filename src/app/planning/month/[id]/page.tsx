'use client';
import { useAuthRedirect } from '@/hooks/useAuthRedirect';
import InvalidWorkspaceId from '@/shared/ui/layouts/InvalidWorkspaceId';
import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import { useSingleSorting } from '@/widgets/table/sorting';
import { useQueryClient } from '@tanstack/react-query';
import {
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type VisibilityState,
} from '@tanstack/react-table';
import { MonthlyPlanningFilters, PlanType, DrrType } from './model/types';
import { useMonthlyPlanningData } from './model/tableHooks';
import { getInitialFilters, filterRow } from './utils/filterHelpers';
import {
  PLANNING_TABLE_BLOCKS,
  PLANNING_ROW_BLOCKS,
  composeColumnsWithSectionBars,
  composeRowsByBlocks,
  composeSections,
} from './blocks';
import { getColumnVisibilityFromExpandedSections } from '@/shared/ui/section-bar-table';
import type { MonthlyPlanningRow } from './model/MonthlyPlanningRow';
import { TableDataProvider } from './context/TableDataContext';
import { monthlyPlanningQueryKeys } from './model/useMonthlyPlanningQuery';
import MonthlyPlanningTable from './ui/MonthlyPlanningTable';
import MonthlyPlanningHeader from './ui/MonthlyPlanningHeader';

import './styles.module.scss';
import { useParams } from 'next/navigation';
import {
  useCallback,
  useDeferredValue,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { upsertMonthlyPlanning, USE_MONTHLY_PLANNING_MOCK } from '@/app/planning/month/[id]/api';
import {
  getDefaultExpandedSections,
  loadExpandedSections,
  saveExpandedSections,
} from './model/expandedSectionsStorage';

const PINNED_COLUMNS = ['product', 'nm_id'] as const;

export default function MonthlyPlanningPage() {
  const { isAuth } = useAuthRedirect();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [revalidationFlag, setRevalidationFlag] = useState(false);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({ nm_id: false });
  const [filters, setFilters] = useState<MonthlyPlanningFilters>(getInitialFilters);
  const [sorting, handleSortingChange] = useSingleSorting({ id: 'nm_id', desc: false });
  const sectionConfigs = useMemo(() => composeSections(PLANNING_TABLE_BLOCKS), []);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>(() =>
    getDefaultExpandedSections(sectionConfigs),
  );

  const workspaceId = useMemo(() => {
    if (typeof id !== 'string' || id.trim() === '') return undefined;
    const parsedId = Number(id);
    return isNaN(parsedId) ? undefined : parsedId;
  }, [id]);

  const [storageReadyWorkspaceId, setStorageReadyWorkspaceId] = useState<number | null>(null);

  useLayoutEffect(() => {
    if (workspaceId === undefined) {
      setStorageReadyWorkspaceId(null);
      return;
    }

    const loaded = loadExpandedSections(workspaceId, sectionConfigs);
    if (loaded) setExpandedSections(loaded);
    setStorageReadyWorkspaceId(workspaceId);
  }, [workspaceId, sectionConfigs]);

  useEffect(() => {
    if (workspaceId === undefined || storageReadyWorkspaceId !== workspaceId) return;
    saveExpandedSections(workspaceId, expandedSections);
  }, [expandedSections, storageReadyWorkspaceId, workspaceId]);

  const { monthlyPlanningData, isPlaceholderData, totals } = useMonthlyPlanningData(
    revalidationFlag,
    filters,
    workspaceId,
    sorting,
  );

  const [localData, setLocalData] = useState<MonthlyPlanningRow[]>([]);

  useEffect(() => {
    if (!isPlaceholderData) {
      setLocalData(monthlyPlanningData);
    }
  }, [monthlyPlanningData, isPlaceholderData]);

  useEffect(() => {
    if (isPlaceholderData || monthlyPlanningData.length === 0) return;
    const firstRow = monthlyPlanningData[0];

    setFilters((prev) => {
      let next = prev;

      if (prev.isWeeklyCalculation === undefined) {
        next = { ...next, isWeeklyCalculation: firstRow.isDetailedByWeeks };
      }

      if (prev.planType === undefined && firstRow.planType) {
        if (next === prev) next = { ...next };
        next.planType = firstRow.planType as PlanType;
      }

      if (prev.drrType === undefined && firstRow.drrType) {
        if (next === prev) next = { ...next };
        next.drrType = firstRow.drrType as DrrType;
      }

      return next;
    });
  }, [monthlyPlanningData, isPlaceholderData]);

  const weeklyCalcSyncedRef = useRef(false);
  useEffect(() => {
    if (filters.isWeeklyCalculation === undefined) return;

    if (!weeklyCalcSyncedRef.current) {
      weeklyCalcSyncedRef.current = true;
      return;
    }

    if (workspaceId) {
      queryClient.invalidateQueries({ queryKey: monthlyPlanningQueryKeys.lists() });
    }
  }, [filters.isWeeklyCalculation, workspaceId, queryClient]);

  const updateRowData = useCallback((nmId: number, updates: Partial<MonthlyPlanningRow>) => {
    setLocalData((prev) => prev.map((row) => (row.nmId === nmId ? { ...row, ...updates } : row)));
  }, []);

  const handleUpsertAndRefetch = useCallback(
    async (items: { nmId: number; [key: string]: unknown }[]) => {
      if (!workspaceId || items.length === 0) return;
      const monthNum = filters.month ?? new Date().getMonth() + 1;
      await upsertMonthlyPlanning(workspaceId, monthNum, items);
      // При использовании мока не инвалидируем — мок не сохраняет данные, refetch перезапишет локальные изменения
      if (!USE_MONTHLY_PLANNING_MOCK) {
        queryClient.invalidateQueries({ queryKey: monthlyPlanningQueryKeys.lists() });
      }
    },
    [workspaceId, filters.month, queryClient],
  );

  const deferredFilters = useDeferredValue(filters);

  const filteredData = useMemo(
    () => localData.filter((row) => filterRow(row, deferredFilters)),
    [localData, deferredFilters],
  );

  const tableData = useMemo(
    () => composeRowsByBlocks(PLANNING_ROW_BLOCKS, filteredData),
    [filteredData],
  );

  const columnVisibilityWithSections = useMemo(
    () =>
      getColumnVisibilityFromExpandedSections(sectionConfigs, expandedSections, columnVisibility),
    [sectionConfigs, expandedSections, columnVisibility],
  );

  const columns = useMemo(
    () =>
      composeColumnsWithSectionBars(PLANNING_TABLE_BLOCKS, {
        expandedSections,
        onExpandedSectionsChange: setExpandedSections,
      }),
    [expandedSections],
  );

  const onColumnVisibilityChange = useCallback(
    (updaterOrValue: VisibilityState | ((prev: VisibilityState) => VisibilityState)) => {
      setColumnVisibility((prev) => {
        const fullState = getColumnVisibilityFromExpandedSections(
          sectionConfigs,
          expandedSections,
          prev,
        );
        return typeof updaterOrValue === 'function'
          ? (updaterOrValue as (prev: VisibilityState) => VisibilityState)(fullState)
          : updaterOrValue;
      });
    },
    [sectionConfigs, expandedSections],
  );

  const table = useReactTable({
    data: tableData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    state: { columnVisibility: columnVisibilityWithSections, sorting },
    onColumnVisibilityChange,
    onSortingChange: handleSortingChange,
    meta: { totals },
    initialState: {
      columnPinning: { left: [...PINNED_COLUMNS] },
    },
  });

  const handleRevalidate = useCallback(() => {
    setRevalidationFlag((prev) => !prev);
  }, []);

  if (!isAuth) {
    return null;
  }

  if (!workspaceId) {
    return <InvalidWorkspaceId title="Планирование месяц" />;
  }

  return (
    <LayoutTablePage>
      <div className="py-page-padding-y px-4 h-full flex flex-col">
        <h1 className="pageHeader mt-5">Планирование месяц</h1>

        <div className="flex-1 h-full flex flex-col">
          <TableDataProvider
            updateRowData={updateRowData}
            onUpsertAndRefetch={handleUpsertAndRefetch}
            allProducts={monthlyPlanningData}
            setFilters={setFilters}
            filters={filters}
          >
            <div className="relative mt-table-margin-top border border-gray-600 overflow-hidden flex flex-col flex-1 rounded-xl">
              <MonthlyPlanningHeader
                table={table}
                filters={filters}
                setFilters={setFilters}
                allProducts={localData}
                allDataLength={monthlyPlanningData.length}
                curDataLength={filteredData.length}
                onEditClick={handleRevalidate}
              />
              {monthlyPlanningData.length === 0 ? (
                <div className="flex flex-1 items-center justify-center py-12">
                  <p className="text-gray-500">Нет данных для отображения</p>
                </div>
              ) : (
                <div className="overflow-hidden flex-1 flex flex-col">
                  <MonthlyPlanningTable table={table} className="flex-1" />
                </div>
              )}
            </div>
          </TableDataProvider>
        </div>
      </div>
    </LayoutTablePage>
  );
}

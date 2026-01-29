'use client';
import { useMemo, useState, useCallback, useEffect } from 'react';
import { useParams } from 'next/navigation';
import {
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type VisibilityState,
} from '@tanstack/react-table';
import { useAuthRedirect } from '@/hooks/useAuthRedirect';
import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import Spinner from '@/shared/ui/spinner/Spinner';
import { MonthlyPlanningFilters } from './model/types';
import { useMonthlyPlanningData } from './model/tableHooks';
import { monthlyPlanningColumns } from './columns';
import MonthlyPlanningTable from './ui/MonthlyPlanningTable';
import MonthlyPlanningHeader from './ui/MonthlyPlanningHeader';
import type { MonthlyPlanningRow } from './model/MonthlyPlanningRow';
import InvalidWorkspaceId from '@/shared/ui/layouts/InvalidWorkspaceId';
import { useSingleSorting } from '@/widgets/table/sorting';
import { TableDataProvider } from './context/TableDataContext';

const PINNED_COLUMNS = ['product', 'nm_id'] as const;

const getInitialFilters = (): MonthlyPlanningFilters => ({
  month: new Date().getMonth() + 1,
  isWeeklyCalculation: false,
  nmId: [],
  abcCategory: null,
  strategy: '',
  fromSeasonPlan: null,
  mainCluster: '',
});

const filterRow = (
  row: MonthlyPlanningRow,
  filters: MonthlyPlanningFilters
): boolean => {
  const nmIds = filters.nmId?.map(Number);

  if (nmIds?.length && !nmIds.includes(row.nm_id)) {
    return false;
  }
  if (filters.abcCategory && row.abc_category !== filters.abcCategory) {
    return false;
  }
  if (filters.strategy && row.strategy !== filters.strategy) {
    return false;
  }
  if (filters.fromSeasonPlan === true && !row.from_season_plan) {
    return false;
  }
  if (filters.fromSeasonPlan === false && row.from_season_plan) {
    return false;
  }
  if (filters.mainCluster && (row.main_cluster ?? '') !== filters.mainCluster) {
    return false;
  }
  return true;
};

export default function MonthlyPlanningPage() {
  const { isAuth, isLoading } = useAuthRedirect();
  const { id } = useParams();
  const [revalidationFlag, setRevalidationFlag] = useState(false);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [filters, setFilters] = useState<MonthlyPlanningFilters>(getInitialFilters);
  const [sorting, handleSortingChange] = useSingleSorting({ id: 'nm_id', desc: false });

  const workspaceId = useMemo(() => {
    if (typeof id !== 'string' || id.trim() === '') return undefined;
    const parsedId = Number(id);
    return isNaN(parsedId) ? undefined : parsedId;
  }, [id]);

  const { monthlyPlanningData, isLoading: isLoadingData } = useMonthlyPlanningData(
    revalidationFlag,
    filters,
    workspaceId,
  );

  const [localData, setLocalData] = useState<MonthlyPlanningRow[]>([]);

  // sync of local data with data from API
  useEffect(() => {
    setLocalData(monthlyPlanningData);
  }, [monthlyPlanningData]);

  const updateRowData = useCallback((nmId: number, updates: Partial<MonthlyPlanningRow>) => {
    setLocalData((prev) =>
      prev.map((row) => (row.nm_id === nmId ? { ...row, ...updates } : row))
    );
  }, []);

  const filteredData = useMemo(
    () => localData.filter((row) => filterRow(row, filters)),
    [localData, filters],
  );

  const table = useReactTable({
    data: filteredData,
    columns: monthlyPlanningColumns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    state: { columnVisibility, sorting },
    onColumnVisibilityChange: setColumnVisibility,
    onSortingChange: handleSortingChange,
    initialState: {
      columnPinning: { left: [...PINNED_COLUMNS] },
    },
  });

  const handleRevalidate = useCallback(() => {
    setRevalidationFlag((prev) => !prev);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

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
          {isLoadingData ? (
            <div className="flex items-center justify-center h-full">
              <Spinner />
            </div>
          ) : monthlyPlanningData.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-gray-500">Нет данных для отображения</p>
            </div>
          ) : (
            <TableDataProvider updateRowData={updateRowData}>
              <div className="relative mt-table-margin-top border border-gray-60 overflow-hidden
              flex flex-col flex-1 rounded-xl">
                <MonthlyPlanningHeader
                  table={table}
                  filters={filters}
                  setFilters={setFilters}
                  allDataLength={monthlyPlanningData.length}
                  curDataLength={filteredData.length}
                  onEditClick={handleRevalidate}
                />
                <div className="overflow-hidden flex-1 flex flex-col">
                  <MonthlyPlanningTable table={table} className="flex-1" />
                </div>
              </div>
            </TableDataProvider>
          )}
        </div>
      </div>
    </LayoutTablePage>
  );
}

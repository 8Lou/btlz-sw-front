'use client';

import { useEffect, useMemo, useState } from 'react';
import { useChecklistSections } from './model/useChecklistSections';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';
import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import {
  getCoreRowModel,
  getSortedRowModel,
  type SortingState,
  type TableMeta,
  useReactTable,
} from '@tanstack/react-table';
import {
  CHECKLIST_TABLE_BLOCKS,
  CHECKLIST_ROW_BLOCKS,
  composeSections,
  composeRowsByBlocks,
  composePinnedColumns,
} from './blocks';
import type { ChecklistRow } from './model/ChecklistRow';
import ChecklistTable from './ui/ChecklistTable';
import { ChecklistTableToolbar } from './ui/ChecklistTableToolbar';
import { getWbChecklist, getDateFrom, getWbChecklistFilters, USE_CHECKLIST_MOCK } from './api';
import { CHECKLIST_MOCK } from '@/app/api/wb-checklist/mock';
import { formatCurrencyRubNullableShort, formatFractionPercentNullable } from '@/utils/format';
import type { ChecklistFiltersResponse, ChecklistResponse } from './model/checklist.types';
import type { WbWarning } from '@/api/model';
import { PRODUCT_IMAGE_URL_SUFFIX } from '@/shared/consts/productImage';
import { useFilterController } from '@/features/filter-controller';
import { useChecklistStore } from './model/checklistStore';
const PINNED_COLUMNS = composePinnedColumns(CHECKLIST_TABLE_BLOCKS);
const EMPTY_WARNINGS: WbWarning[] = [];
const SECTION_CONFIGS = composeSections(CHECKLIST_TABLE_BLOCKS);

function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-');
  return `${day}.${month}.${year}`;
}

export default function ChecklistPage() {
  const workspaceId = useWorkspaceId();
  const [nmId, setNmId] = useState<number | undefined>();
  const { columns, columnVisibility } = useChecklistSections(
    CHECKLIST_TABLE_BLOCKS,
    SECTION_CONFIGS,
  );

  const [data, setData] = useState<ChecklistResponse | undefined>();
  const [filtersData, setFiltersData] = useState<ChecklistFiltersResponse | undefined>();
  const [appliedFiltersData, setAppliedFiltersData] = useState<
    ChecklistFiltersResponse | undefined
  >();

  const [date, setDate] = useState<Date | null>(() => {
    const [year, month, day] = getDateFrom().split('-').map(Number);
    return new Date(year, month - 1, day);
  });

  const handleCategoryFiltersChange = (resolved: Record<string, string[]> | null) => {
    if (!workspaceId) return;
    if (!resolved) {
      setAppliedFiltersData(undefined);
      return;
    }
    getWbChecklistFilters(workspaceId, { filters: resolved }).then(setAppliedFiltersData);
  };

  useEffect(() => {
    if (!nmId || !workspaceId || !date) return;
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    getWbChecklist(nmId, workspaceId, `${year}-${month}-${day}`).then(setData);
  }, [nmId, workspaceId, date]);

  useEffect(() => {
    if (!workspaceId) return;
    getWbChecklistFilters(workspaceId, { filters: {} }).then(setFiltersData);
  }, [workspaceId]);

  const {
    filterProps,
    reset: resetFilters,
    persist: persistFilters,
    getSelectedNmId,
  } = useFilterController({
    filterSources: filtersData?.filters,
    skuFilterSources: (appliedFiltersData ?? filtersData)?.filters,
    onCategoryFiltersChange: handleCategoryFiltersChange,
    isSingleSelect: true,
    persistKey: workspaceId ? `filter:checklist:${workspaceId}` : undefined,
    onRestored: (restoredNmId) => {
      if (restoredNmId) setNmId(Number(restoredNmId));
    },
  });

  const handleApply = () => {
    persistFilters();
    const nmId = getSelectedNmId();
    if (nmId) {
      setNmId(Number(nmId));
    }
  };

  const checklistDisplay = useMemo<ChecklistResponse | undefined>(() => {
    if (data?.days?.length) return data;
    if (USE_CHECKLIST_MOCK) return CHECKLIST_MOCK;
    return data;
  }, [data]);

  const tableData = useMemo<ChecklistRow[]>(() => {
    const days = checklistDisplay?.days;
    if (days?.length) {
      return days.map((day) => ({ ...day, date: formatDate(day.date) }));
    }
    return [];
  }, [checklistDisplay]);

  const rows = useMemo(() => composeRowsByBlocks(CHECKLIST_ROW_BLOCKS, tableData), [tableData]);

  const general = checklistDisplay?.general;
  const imageUrl = general?.imageUrl;
  const [sorting, setSorting] = useState<SortingState>([]);
  const tableMeta: TableMeta<ChecklistRow> & {
    checklistSummary?: ChecklistResponse['summary'];
    checklistMaxCpc?: number;
    ctrPpcBadge: string;
  } = {
    headerThumbnail: {
      imageUrl: imageUrl ? imageUrl + PRODUCT_IMAGE_URL_SUFFIX : undefined,
      alt: general?.title ?? '',
    },
    checklistSummary: checklistDisplay?.summary,
    ctrAutoBadge: formatFractionPercentNullable(checklistDisplay?.summary?.ctrAuto ?? null) ?? '—',
    ctrRsAutoBadge:
      formatFractionPercentNullable(checklistDisplay?.summary?.ctrRsAuto ?? null) ?? '—',
    ctrSearchAutoBadge:
      formatFractionPercentNullable(checklistDisplay?.summary?.ctrSearchAuto ?? null) ?? '—',
    ctrPpcBadge: formatFractionPercentNullable(checklistDisplay?.summary?.ctrPpc ?? null) ?? '—',
    maxCpcBadge: formatCurrencyRubNullableShort(checklistDisplay?.maxValues?.maxCpc ?? null) ?? '—',
    checklistMaxCpc: checklistDisplay?.maxValues?.maxCpc,
  };

  const table = useReactTable<ChecklistRow>({
    data: rows,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    state: { columnVisibility, sorting },
    onSortingChange: setSorting,
    initialState: {
      columnPinning: { left: PINNED_COLUMNS },
    },
    meta: tableMeta,
  });

  const setAllRows = useChecklistStore((s) => s.setAllRows);
  const setWarnings = useChecklistStore((s) => s.setWarnings);
  const setStoreNmId = useChecklistStore((s) => s.setNmId);

  useEffect(() => {
    setAllRows(checklistDisplay?.days ?? []);
    setWarnings(checklistDisplay?.warnings ?? EMPTY_WARNINGS);
  }, [checklistDisplay, setAllRows, setWarnings]);

  useEffect(() => {
    setStoreNmId(nmId);
  }, [nmId, setStoreNmId]);

  return (
    <LayoutTablePage>
      <div className="py-page-padding-y px-4 h-full flex flex-col">
        <h1 className="pageHeader mt-5">Чек-лист</h1>

        <div className="flex-1 h-full flex flex-col min-h-0">
          <div className="relative border border-gray-600 rounded-[10px] h-full overflow-hidden flex flex-col">
            <div className="overflow-hidden flex-1 flex flex-col">
              <ChecklistTable
                table={table}
                className="flex-1"
                prependHeader={
                  <ChecklistTableToolbar
                    generalTitle={general?.title ?? ''}
                    nmId={general?.nmId ?? ''}
                    vendorCode={general?.vendorCode ?? ''}
                    cabinetName={general?.cabinetName ?? ''}
                    date={date}
                    onDateChange={setDate}
                    filterProps={filterProps}
                    onFilterApply={handleApply}
                    onFilterReset={resetFilters}
                  />
                }
              />
            </div>
          </div>
        </div>
      </div>
    </LayoutTablePage>
  );
}

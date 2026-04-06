'use client';

import { useEffect, useMemo, useState } from 'react';
import { useChecklistSections } from './model/useChecklistSections';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';
import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import ImageXIcon from '@/icons/ImageXIcon';
import ProductCard from './ui/product-card/ProductCard';
import { DayPicker } from '@/shared/ui/date-picker';
import { getCoreRowModel, getSortedRowModel, useReactTable } from '@tanstack/react-table';
import {
  CHECKLIST_TABLE_BLOCKS,
  CHECKLIST_ROW_BLOCKS,
  composeSections,
  composeRowsByBlocks,
  composePinnedColumns,
} from './blocks';
import { ColumnBadge } from './blocks/flat-rate';
import type { ChecklistRow } from './model/ChecklistRow';
import ChecklistTable from './ui/ChecklistTable';
import Image from 'next/image';
import { getWbChecklist, getDateFrom, getWbChecklistFilters } from './api';
import { formatCurrencyRubNullable, formatFractionPercentNullable } from '@/utils/format';
import type { ChecklistFiltersResponse, ChecklistResponse } from './model/checklist.types';
import { PRODUCT_IMAGE_URL_SUFFIX } from '@/shared/consts/productImage';
import { FilterPopoverTrigger, FilterPopoverContent } from '@/shared/ui/filter-popover';
import { useFilterController } from '@/features/filter-controller';
import { useChecklistStore } from './model/checklistStore';
const PINNED_COLUMNS = composePinnedColumns(CHECKLIST_TABLE_BLOCKS);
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

  const tableData = useMemo<ChecklistRow[]>(() => {
    if (data?.days?.length) {
      return data.days.map((day) => ({ ...day, date: formatDate(day.date) }));
    }
    return [];
  }, [data]);

  const rows = useMemo(() => composeRowsByBlocks(CHECKLIST_ROW_BLOCKS, tableData), [tableData]);

  const table = useReactTable<ChecklistRow>({
    data: rows,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    state: { columnVisibility },
    initialState: {
      columnPinning: { left: PINNED_COLUMNS },
    },
  });

  const setAllRows = useChecklistStore((s) => s.setAllRows);

  useEffect(() => {
    setAllRows(data?.days ?? []);
  }, [data, setAllRows]);

  const [filterOpen, setFilterOpen] = useState(false);
  const [containerEl, setContainerEl] = useState<HTMLDivElement | null>(null);

  const general = data?.general;
  const imageUrl = general?.imageUrl;

  return (
    <LayoutTablePage>
      <div className="py-page-padding-y px-4 h-full flex flex-col">
        <h1 className="pageHeader mt-5">Чек-лист</h1>

        <div className="flex-1 h-full flex flex-col min-h-0">
          <div
            ref={setContainerEl}
            className="relative border border-gray-600 rounded-[10px] h-full overflow-hidden flex flex-col"
          >
            <ColumnBadge
              containerEl={containerEl}
              columnId="ctrRsAuto"
              color="var(--color-primary-500)"
              title="Рынок"
              value={formatFractionPercentNullable(data?.summary?.ctrRsAuto ?? null) ?? '—'}
            />
            <ColumnBadge
              containerEl={containerEl}
              columnId="cpcRsAuto"
              color="var(--color-danger-500)"
              title="MAX"
              value={formatCurrencyRubNullable(data?.maxValues?.maxCpc ?? null) ?? '—'}
            />
            <div className="fixed top-32 w-30 h-39.75 bg-white z-20 rounded-tl-lg pinned-left-edge-shadow">
              <div className="relative w-26.25 h-34.75 mt-2.5 ml-1.5 flex rounded-lg items-center justify-center px-1.5 py-2.5 bg-white overflow-hidden">
                {imageUrl ? (
                  <Image
                    src={imageUrl + PRODUCT_IMAGE_URL_SUFFIX}
                    alt={general?.title ?? ''}
                    fill
                    className="object-contain"
                  />
                ) : (
                  <ImageXIcon width={50} height={50} />
                )}
              </div>
            </div>
            <div className="h-14 px-5 flex justify-start items-center gap-6 border-b border-gray-600">
              <FilterPopoverTrigger
                placement="bottom"
                shiftX={-30}
                open={filterOpen}
                onOpenChange={setFilterOpen}
                content={(ctx) => (
                  <FilterPopoverContent
                    {...filterProps}
                    onApply={() => {
                      handleApply();
                      ctx.close();
                    }}
                    onReset={() => {
                      resetFilters();
                      ctx.close();
                    }}
                  />
                )}
                trigger={
                  <ProductCard
                    title={general?.title ?? ''}
                    nmId={general?.nmId ?? ''}
                    vendorCode={general?.vendorCode ?? ''}
                    isOpen={filterOpen}
                  />
                }
              />
              <DayPicker date={date} onDateChange={setDate} />
              <div className="w-36 h-8 bg-primary-light py-1.5 px-4 text-sm rounded-md truncate">
                {general?.cabinetName ?? ''}
              </div>
              <div className="text-sm font-medium">{general?.title ?? ''}</div>
            </div>
            <div className="overflow-hidden flex-1 flex flex-col">
              <ChecklistTable table={table} className="flex-1 mt-7" />
            </div>
          </div>
        </div>
      </div>
    </LayoutTablePage>
  );
}

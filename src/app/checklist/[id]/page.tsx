'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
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
  CHECKLIST_ROW_BLOCKS,
  composeSections,
  composeRowsByBlocks,
  composePinnedColumns,
} from './blocks';
import type { ChecklistRow } from './model/ChecklistRow';
import ChecklistTable from './ui/ChecklistTable';
import { ChecklistTableToolbar } from './ui/ChecklistTableToolbar';
import { getWbChecklist, getDateFrom, getWbChecklistFilters } from './api';
import {
  formatCurrencyRubNullableShort,
  formatFractionPercent,
  formatFractionPercentNullable,
  formatNumberNullable,
} from '@/utils/format';
import type { ChecklistFiltersResponse, ChecklistResponse } from './model/checklist.types';
import type { WbWarning } from '@/api/model';
import { PRODUCT_IMAGE_URL_SUFFIX } from '@/shared/consts/productImage';
import { useFilterController } from '@/features/filter-controller';
import { useChecklistStore } from './model/checklistStore';
import { useSearchPositionsSelectionSync } from './model/useSearchPositionsSelectionSync';
import { useChecklistTableBlocks } from './model/useChecklistTableBlocks';

const EMPTY_WARNINGS: WbWarning[] = [];

function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-');

  return `${day}.${month}.${year}`;
}

function getDefaultChecklistDate(): Date {
  const [year, month, day] = getDateFrom().split('-').map(Number);

  return new Date(year, month - 1, day);
}

function formatDateToIso(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function parseIsoDate(value: string): Date | null {
  const [year, month, day] = value.split('-').map(Number);

  if (!year || !month || !day) return null;

  const parsed = new Date(year, month - 1, day);

  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

function getRestoredChecklistDate(storageKey?: string): Date {
  if (!storageKey || !isBrowser()) return getDefaultChecklistDate();

  const restored = localStorage.getItem(storageKey);

  if (!restored) return getDefaultChecklistDate();

  return parseIsoDate(restored) ?? getDefaultChecklistDate();
}

export default function ChecklistPage() {
  const workspaceId = useWorkspaceId();
  const [nmId, setNmId] = useState<number | undefined>();

  const [data, setData] = useState<ChecklistResponse | undefined>();
  const [isLoading, setIsLoading] = useState(false);
  const [filtersData, setFiltersData] = useState<ChecklistFiltersResponse | undefined>();
  const [appliedFiltersData, setAppliedFiltersData] = useState<
    ChecklistFiltersResponse | undefined
  >();

  const datePersistKey = workspaceId ? `date:checklist:${workspaceId}` : undefined;
  const [date, setDate] = useState<Date | null>(() => getDefaultChecklistDate());
  const [restoredDateKey, setRestoredDateKey] = useState<string | null>(datePersistKey ?? null);

  useEffect(() => {
    setDate(getRestoredChecklistDate(datePersistKey));
    setRestoredDateKey(datePersistKey ?? null);
  }, [datePersistKey]);

  useEffect(() => {
    if (!datePersistKey) return;

    if (!date) {
      localStorage.removeItem(datePersistKey);

      return;
    }

    localStorage.setItem(datePersistKey, formatDateToIso(date));
  }, [date, datePersistKey]);

  const handleCategoryFiltersChange = useCallback(
    (resolved: Record<string, string[]> | null) => {
      if (!workspaceId) return;

      if (!resolved) {
        setAppliedFiltersData(undefined);

        return;
      }

      getWbChecklistFilters(workspaceId, { filters: resolved }).then(setAppliedFiltersData);
    },
    [workspaceId],
  );

  useEffect(() => {
    if (!nmId || !workspaceId || !date) return;

    if ((datePersistKey ?? null) !== restoredDateKey) return;

    let cancelled = false;

    setIsLoading(true);
    getWbChecklist(nmId, workspaceId, formatDateToIso(date))
      .then((response) => {
        if (cancelled) return;

        setData(response);
      })
      .finally(() => {
        if (cancelled) return;

        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [nmId, workspaceId, date, datePersistKey, restoredDateKey]);

  useEffect(() => {
    if (!workspaceId) return;

    getWbChecklistFilters(workspaceId, { filters: {} }).then(setFiltersData);
  }, [workspaceId]);

  useEffect(() => {
    if (nmId || !filtersData?.filters?.length) return;

    const nmIdFilter = filtersData.filters.find((filter) => filter.type === 'nmId');
    const firstNmId = nmIdFilter?.values[0]?.value;

    if (!firstNmId) return;

    const parsedNmId = Number(firstNmId);

    if (Number.isNaN(parsedNmId)) return;

    setNmId(parsedNmId);
    setDate(parseIsoDate(getDateFrom()) ?? getDefaultChecklistDate());
  }, [filtersData, nmId]);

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

  const checklistTableBlock = useChecklistTableBlocks(checklistDisplay);
  const PINNED_COLUMNS = composePinnedColumns(checklistTableBlock);
  const SECTION_CONFIGS = composeSections(checklistTableBlock);

  const { columns, columnVisibility } = useChecklistSections(checklistTableBlock, SECTION_CONFIGS);

  const general = checklistDisplay?.general;
  const responseNmId =
    general?.nmId != null && general.nmId !== '' ? Number(general.nmId) : undefined;

  useSearchPositionsSelectionSync(
    workspaceId ?? undefined,
    nmId,
    responseNmId,
    checklistDisplay?.days,
  );

  const imageUrl = general?.imageUrl;
  const [sorting, setSorting] = useState<SortingState>([]);
  const conversionData = checklistDisplay?.conversion;
  const normalizeSubjectFraction = (value: unknown) =>
    value == null || typeof value !== 'number' || !Number.isFinite(value) ? 0 : value;

  const tableMeta: TableMeta<ChecklistRow> & {
    checklistSummary?: ChecklistResponse['summary'];
    checklistMaxCpc?: number;
    ctrPpcBadge: string;
    conversionsMaxCartPriceBadge: string;
    conversionsSummaryBenchmarkAddToCart: number;
    conversionsSummaryBenchmarkCartToOrder: number;
    conversionsSummaryBenchmarkClickToOrder: number;
    conversionsMarketClickToCartBadge: string;
    conversionsMaxOrderPriceBadge: string;
    conversionsMarketCartToOrderBadge: string;
    conversionsMarketClickToOrderBadge: string;
    conversionsCardRatingSubject: string;
    conversionsCardRatingSubjectRaw?: number;
    maxDrr: string;
    orderPricePolki: string;
    orderPriceSearch: string;
    cartPricePolki: string;
    cartPriceSearch: string;
  } = {
    headerThumbnail: {
      imageUrl: imageUrl ? imageUrl + PRODUCT_IMAGE_URL_SUFFIX : undefined,
      alt: general?.title ?? '',
    },
    checklistSummary: checklistDisplay?.summary,
    ctrAutoBadge:
      formatFractionPercentNullable(checklistDisplay?.conversion?.avgCtrAuto ?? null) ??
      formatFractionPercentNullable(checklistDisplay?.conversion?.ctrAutoSubject ?? null) ??
      '',
    ctrRsAutoBadge:
      formatFractionPercentNullable(checklistDisplay?.conversion?.avgCtrRsAuto ?? null) ?? '—',
    ctrSearchAutoBadge:
      formatFractionPercentNullable(checklistDisplay?.conversion?.avgCtrSearchAuto ?? null) ?? '—',
    ctrPpcBadge:
      formatFractionPercentNullable(checklistDisplay?.conversion?.avgCtrPpc ?? null) ??
      formatFractionPercentNullable(checklistDisplay?.summary?.ctrPpc ?? null) ??
      '—',
    ctrManualBadge:
      formatFractionPercentNullable(checklistDisplay?.conversion?.avgCtrManual ?? null) ?? '—',
    ctrRsManualBadge:
      formatFractionPercentNullable(checklistDisplay?.conversion?.avgCtrRsManual ?? null) ?? '—',
    ctrSearchManualBadge:
      formatFractionPercentNullable(checklistDisplay?.conversion?.avgCtrSearchManual ?? null) ??
      '—',
    maxCpcBadge: formatCurrencyRubNullableShort(checklistDisplay?.maxValues?.maxCpc ?? null) ?? '—',
    checklistMaxCpc: checklistDisplay?.maxValues?.maxCpc,
    conversionsMaxCartPriceBadge:
      formatCurrencyRubNullableShort(checklistDisplay?.maxValues?.maxCartPrice ?? null) ?? '—',
    conversionsSummaryBenchmarkAddToCart: normalizeSubjectFraction(
      conversionData?.clickToCartSubject,
    ),
    conversionsSummaryBenchmarkCartToOrder: normalizeSubjectFraction(
      conversionData?.cartToOrderSubject,
    ),
    conversionsSummaryBenchmarkClickToOrder: normalizeSubjectFraction(
      conversionData?.clickToOrderSubject,
    ),
    conversionsMarketClickToCartBadge:
      formatFractionPercentNullable(checklistDisplay?.conversion?.clickToCartSubject ?? null) ||
      formatFractionPercent(0, 2),
    conversionsMaxOrderPriceBadge:
      formatCurrencyRubNullableShort(checklistDisplay?.maxValues?.maxOrderPrice ?? null) ?? '—',
    conversionsMarketCartToOrderBadge:
      formatFractionPercentNullable(checklistDisplay?.conversion?.cartToOrderSubject ?? null) ||
      formatFractionPercent(0, 2),
    conversionsMarketClickToOrderBadge:
      formatFractionPercentNullable(checklistDisplay?.conversion?.clickToOrderSubject ?? null) ||
      formatFractionPercent(0, 2),
    conversionsCardRatingSubject:
      formatNumberNullable(checklistDisplay?.conversion?.cardRatingSubject ?? null, 2) ||
      formatNumberNullable(0, 2),
    conversionsCardRatingSubjectRaw: checklistDisplay?.conversion?.cardRatingSubject,
    maxDrr:
      formatFractionPercentNullable(checklistDisplay?.maxValues.maxDrr ?? null) ||
      formatFractionPercent(0, 2),
    orderPricePolki:
      formatCurrencyRubNullableShort(checklistDisplay?.maxValues.orderPricePolki ?? null, 1) ||
      formatCurrencyRubNullableShort(0, 1),
    orderPriceSearch:
      formatCurrencyRubNullableShort(checklistDisplay?.maxValues.orderPriceSearch ?? null, 1) ||
      formatCurrencyRubNullableShort(0, 1),
    cartPricePolki:
      formatCurrencyRubNullableShort(checklistDisplay?.maxValues.cartPricePolki ?? null, 1) ||
      formatCurrencyRubNullableShort(0, 1),
    cartPriceSearch:
      formatCurrencyRubNullableShort(checklistDisplay?.maxValues.cartPriceSearch ?? null, 1) ||
      formatCurrencyRubNullableShort(0, 1),
  };

  const table = useReactTable<ChecklistRow>({
    data: rows,
    columns,
    enableRowSelection: true,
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
      <LayoutTablePage.Header>Чек-лист</LayoutTablePage.Header>
      <LayoutTablePage.Content>
        <ChecklistTable
          table={table}
          className="flex-1"
          isLoading={isLoading}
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
      </LayoutTablePage.Content>
    </LayoutTablePage>
  );
}

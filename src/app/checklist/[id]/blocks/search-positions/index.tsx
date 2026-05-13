'use client';

import { useEffect, useMemo } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import clsx from 'clsx';
import { columnHelper } from '@/app/checklist/[id]/columns/utils';
import type { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import type { ChecklistTableBlock } from '../types';
import { formatFractionPercentNullable, formatNumber } from '@/utils/format';
import { OrdersSelect } from '@/shared/ui/orders-select';
import {
  useChecklistStore,
  type SearchPositionsGroupVariant,
} from '@/app/checklist/[id]/model/checklistStore';
import {
  EMPTY_SEARCH_CLUSTER,
  getOrderedSearchClusterOptions,
  saveSearchPositionsClusters,
} from '@/app/checklist/[id]/model/searchClustersSelection';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';

const TRIPLET_LABEL = 'Позиции в поиске (кластеры)';

const HEADER_ROW1 = clsx(
  '!bg-purple-150 [&::before]:hidden !border-b !border-gray-300',
  'h-8.75! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0!',
);

// Высота ячейки = высота триггера OrdersSelect (35px)
const HEADER_ROW_SELECT = clsx(
  'h-8.75! min-h-8.75! [&::before]:hidden !border-b !border-gray-300',
  '!bg-purple-150 font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0!',
);

const HEADER_LEAF = clsx(
  'h-8.75! min-h-8.75! max-h-8.75! self-start!',
  '!bg-purple-150 [&::before]:hidden border-b! border-b-gray-600!',
  'font-sans! p-0! [&::before]:hidden !overflow-visible flex min-h-0! flex-col',
  'font-medium! text-sm! leading-[120%]! text-center!',
);

const TD_BASE = 'h-10! p-0! text-center! font-sans! text-sm! bg-white';

const LEAF_HEADERS = ['Частота 30Д', '% охвата', 'Средняя позиция'] as const;
const SEARCH_POSITION_METRICS = {
  frequency30d: 0,
  coveragePercent: 1,
  avgPosition: 2,
} as const;

type LeftBorderKind = 'section' | 'triplet' | 'none';
type SearchPositionMetricIndex =
  (typeof SEARCH_POSITION_METRICS)[keyof typeof SEARCH_POSITION_METRICS];

function tripletLeftBorder(kind: LeftBorderKind): string | undefined {
  if (kind === 'section') return 'border-l! border-l-gray-600!';

  if (kind === 'triplet') return 'border-l! border-l-gray-300!';

  return '!border-l-0';
}

type SearchPositionMetric = number | null | undefined;

function getSelectedClusterKey(groupIndex: number): SearchPositionsGroupVariant {
  return useChecklistStore.getState().searchPositionsGroupVariant[groupIndex] ?? '';
}

function getClusterMetric(
  row: ChecklistRow,
  clusterKey: string,
  metricIndex: SearchPositionMetricIndex,
): SearchPositionMetric {
  if (!clusterKey || clusterKey === EMPTY_SEARCH_CLUSTER) return null;

  const cluster = row.searchClusters?.find((item) => item.searchCluster === clusterKey);

  if (!cluster) return null;

  if (metricIndex === SEARCH_POSITION_METRICS.frequency30d) return cluster.frequency30d;

  if (metricIndex === SEARCH_POSITION_METRICS.coveragePercent) return cluster.coveragePercent;

  return cluster.avgPosition;
}

function formatMetricValue(
  raw: SearchPositionMetric,
  metricIndex: SearchPositionMetricIndex,
): string {
  if (raw == null || !Number.isFinite(raw)) return '—';

  if (metricIndex === SEARCH_POSITION_METRICS.coveragePercent)
    return formatFractionPercentNullable(raw, 2);

  if (metricIndex === SEARCH_POSITION_METRICS.avgPosition) return formatNumber(raw, 2);

  return formatNumber(raw);
}

function selectDisplayValue(variant: string, options: string[], groupIndex: number): string {
  if (variant && options.includes(variant)) return variant;

  return options[groupIndex] ?? options[0] ?? EMPTY_SEARCH_CLUSTER;
}

const SearchPositionsVariantSelect = ({ groupIndex }: { groupIndex: number }) => {
  const workspaceId = useWorkspaceId();
  const variant = useChecklistStore((s) => s.searchPositionsGroupVariant[groupIndex]);
  const allRows = useChecklistStore((state) => state.allRows);
  const nmId = useChecklistStore((s) => s.nmId);
  const setVariant = useChecklistStore((s) => s.setSearchPositionsGroupVariant);
  const options = useMemo(() => {
    const ordered = getOrderedSearchClusterOptions(allRows);

    return ordered.length ? ordered : [EMPTY_SEARCH_CLUSTER];
  }, [allRows]);
  const selectedValue = selectDisplayValue(variant, options, groupIndex);

  useEffect(() => {
    if (variant !== selectedValue) {
      setVariant(groupIndex, selectedValue);
    }
  }, [groupIndex, selectedValue, setVariant, variant]);

  const handleChange = (value: SearchPositionsGroupVariant) => {
    setVariant(groupIndex, value);

    if (!workspaceId || !nmId) return;

    const { searchPositionsGroupVariant } = useChecklistStore.getState();
    const next = [...searchPositionsGroupVariant] as [string, string, string];

    next[groupIndex] = value;
    saveSearchPositionsClusters(workspaceId, nmId, next);
  };

  return (
    <OrdersSelect
      options={options}
      defaultValue={selectedValue}
      onChange={handleChange}
      renderLabel={(value) => (value === EMPTY_SEARCH_CLUSTER ? '—' : value)}
    />
  );
}

const SearchPositionMetricCell = ({
  row,
  groupIndex,
  metricIndex,
}: {
  row: ChecklistRow;
  groupIndex: number;
  metricIndex: SearchPositionMetricIndex;
}) => {
  const selectedClusterKey = useChecklistStore(
    (s) => s.searchPositionsGroupVariant[groupIndex] ?? '',
  );
  const raw = getClusterMetric(row, selectedClusterKey, metricIndex);

  return (
    <div className="flex justify-center text-center items-center h-full w-full">
      {formatMetricValue(raw, metricIndex)}
    </div>
  );
}

function buildMetricColumn(
  groupIndex: number,
  metricIndex: SearchPositionMetricIndex,
  leftBorder: LeftBorderKind,
): ColumnDef<ChecklistRow> {
  const id = `search_positions_g${groupIndex}_m${metricIndex}`;
  const borderClass = tripletLeftBorder(leftBorder);

  return columnHelper.display({
    id,
    header: () => (
      <div className="flex h-full min-h-0 w-full items-center justify-center text-center leading-[120%]">
        {LEAF_HEADERS[metricIndex]}
      </div>
    ),
    size: metricIndex === SEARCH_POSITION_METRICS.frequency30d ? 100 : 80,
    enableSorting: false,
    meta: {
      thClassName: clsx(HEADER_LEAF, borderClass),
      tdClassName: clsx(TD_BASE, borderClass),
      headerCellStretch: true,
      showSortIcon: false,
      headerLabel: `${TRIPLET_LABEL} — ${LEAF_HEADERS[metricIndex]}`,
      getExportValue: (cell) => {
        const selectedClusterKey = getSelectedClusterKey(groupIndex);
        const value = getClusterMetric(cell.row.original, selectedClusterKey, metricIndex);

        return value == null || !Number.isFinite(value) ? '' : String(value);
      },
    },
    cell: ({ row }) => (
      <SearchPositionMetricCell
        row={row.original}
        groupIndex={groupIndex}
        metricIndex={metricIndex}
      />
    ),
  });
}

function buildTripletColumn(groupIndex: number): ColumnDef<ChecklistRow> {
  const isFirstTriplet = groupIndex === 0;
  const tripletBorder: LeftBorderKind = isFirstTriplet ? 'section' : 'triplet';

  return columnHelper.group({
    id: `search_positions_triplet_${groupIndex}`,
    header: () => <SearchPositionsVariantSelect groupIndex={groupIndex} />,
    meta: {
      thClassName: clsx(HEADER_ROW_SELECT, tripletLeftBorder(tripletBorder)),
    },
    columns: [
      buildMetricColumn(groupIndex, SEARCH_POSITION_METRICS.frequency30d, tripletBorder),
      buildMetricColumn(groupIndex, SEARCH_POSITION_METRICS.coveragePercent, 'triplet'),
      buildMetricColumn(groupIndex, SEARCH_POSITION_METRICS.avgPosition, 'triplet'),
    ],
  }) as ColumnDef<ChecklistRow>;
}

const LEAF_IDS = Array.from({ length: 3 }, (_, g) =>
  Array.from({ length: 3 }, (_, m) => `search_positions_g${g}_m${m}`),
).flat();

const searchPositionsColumnsRoot = columnHelper.group({
  id: 'search_positions_block',
  header: TRIPLET_LABEL,
  meta: {
    thClassName: clsx(HEADER_ROW1, tripletLeftBorder('section')),
  },
  columns: [buildTripletColumn(0), buildTripletColumn(1), buildTripletColumn(2)],
}) as ColumnDef<ChecklistRow>;

export const searchPositionsBlock: ChecklistTableBlock<ChecklistRow> = {
  id: 'search_positions',
  section: {
    id: 'search_positions_section',
    label: 'Позиции в поиске (кластеры)',
    barColor: 'var(--color-purple-150)',
    defaultExpanded: false,
    barMarginLeft: 0,
    barHeaderHeight: 105,
    columnIds: LEAF_IDS,
  },
  columns: [searchPositionsColumnsRoot],
};

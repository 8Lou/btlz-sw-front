'use client';

import type { ColumnDef } from '@tanstack/react-table';
import clsx from 'clsx';
import { columnHelper } from '@/app/checklist/[id]/columns/utils';
import type { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import type { ChecklistTableBlock } from '../types';
import { formatNumber } from '@/utils/format';
import { OrdersSelect } from '@/shared/ui/orders-select';
import {
  useChecklistStore,
  type SearchPositionsGroupVariant,
} from '@/app/checklist/[id]/model/checklistStore';

const TRIPLET_LABEL = 'Позиции в поиске (кластеры)';

const HEADER_ROW1 = clsx(
  '!bg-purple-100 [&::before]:hidden !border-b !border-gray-300',
  'h-8.75! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0!',
);

// Высота ячейки = высота триггера OrdersSelect (35px)
const HEADER_ROW_SELECT = clsx(
  'h-8.75! min-h-8.75! [&::before]:hidden !border-b !border-gray-300',
  '!bg-purple-100 font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0!',
);

const HEADER_LEAF = clsx(
  'h-8.75! min-h-8.75! max-h-8.75! self-start!',
  '!bg-purple-100 [&::before]:hidden border-b! border-b-gray-600!',
  'font-sans! p-0! [&::before]:hidden !overflow-visible flex min-h-0! flex-col',
  'font-medium! text-sm! leading-[120%]! text-center!',
);

const TD_BASE = 'h-10! p-0! text-center! font-sans! text-sm! bg-white';

const VARIANT_OPTIONS = ['0', '1', '2'] as const;
type VariantOpt = (typeof VARIANT_OPTIONS)[number];

const VARIANT_LABELS: Record<VariantOpt, string> = {
  '0': 'Вариант 1',
  '1': 'Вариант 2',
  '2': 'Вариант 3',
};

const LEAF_HEADERS = ['Частота 30Д', '% охвата', 'Средняя позиция'] as const;

type LeftBorderKind = 'section' | 'triplet' | 'none';

function tripletLeftBorder(kind: LeftBorderKind): string | undefined {
  if (kind === 'section') return 'border-l! border-l-gray-600!';
  if (kind === 'triplet') return 'border-l! border-l-gray-300!';
  return '!border-l-0';
}

function getCubeMetric(row: ChecklistRow, groupIndex: number): number | null | undefined {
  return row.searchPositionsCube?.[groupIndex];
}

function SearchPositionsVariantSelect({ groupIndex }: { groupIndex: number }) {
  const variant = useChecklistStore((s) => s.searchPositionsGroupVariant[groupIndex]);
  const setVariant = useChecklistStore((s) => s.setSearchPositionsGroupVariant);
  const key = String(variant) as VariantOpt;

  // TODO: mock реализация для отображения верстки, требует переработки после появления апи
  const handleChange = (value: string | number) => {
    setVariant(groupIndex, Number(value) as SearchPositionsGroupVariant);
  };

  return (
    <OrdersSelect
      options={VARIANT_OPTIONS}
      defaultValue={key}
      onChange={handleChange}
      renderLabel={(value) => VARIANT_LABELS[value]}
    />
  );
}

function SearchPositionMetricCell({
  row,
  groupIndex,
}: {
  row: ChecklistRow;
  groupIndex: number;
  metricIndex: number;
}) {
  const raw = getCubeMetric(row, groupIndex);
  return (
    <div className="flex justify-center text-center items-center h-full w-full">
      {raw == null || !Number.isFinite(raw) ? '—' : formatNumber(raw)}
    </div>
  );
}

function buildMetricColumn(
  groupIndex: number,
  metricIndex: number,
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
    size: metricIndex === 0 ? 100 : 80,
    enableSorting: false,
    meta: {
      thClassName: clsx(HEADER_LEAF, borderClass),
      tdClassName: clsx(TD_BASE, borderClass),
      headerCellStretch: true,
      showSortIcon: false,
      headerLabel: `${TRIPLET_LABEL} — ${LEAF_HEADERS[metricIndex]}`,
      getExportValue: (cell) => {
        const value = getCubeMetric(cell.row.original, groupIndex);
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
      buildMetricColumn(groupIndex, 0, tripletBorder),
      buildMetricColumn(groupIndex, 1, 'none'),
      buildMetricColumn(groupIndex, 2, 'none'),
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
    barColor: 'var(--color-purple-100)',
    defaultExpanded: false,
    barMarginLeft: 0,
    barHeaderHeight: 105,
    columnIds: LEAF_IDS,
  },
  columns: [searchPositionsColumnsRoot],
};

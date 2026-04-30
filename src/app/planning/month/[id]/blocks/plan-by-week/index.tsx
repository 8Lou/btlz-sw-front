'use client';

import type { ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '@/app/planning/month/[id]/blocks/types';
import type { MonthlyPlanningRow } from '@/app/planning/month/[id]/model/MonthlyPlanningRow';
import {
  columnHelper,
  SORT_ICON_COLUMN_WIDTH,
  WIDTHS,
} from '@/app/planning/month/[id]/blocks/utils';
import { CENTER_CELL_CLASS } from '@/app/planning/month/[id]/blocks/constants';
import {
  formatCurrencyRubNullable,
  formatFractionPercentNullable,
  formatValueOrDash,
  parseRubValue,
} from '@/utils/format';
import { parsePercentInput } from '@/app/planning/month/[id]/blocks/lib/parsers';
import EditableCell from '@/app/planning/month/[id]/ui/cells/EditableCell';
import { useWeek5Days } from '@/app/planning/month/[id]/lib/week-days';
import clsx from 'clsx';
import {
  ColumnSumHeader,
  type ColumnSumAccessor,
} from '@/app/planning/month/[id]/ui/ColumnSumHeader';

const STYLES = {
  groupTh: clsx(
    '!bg-lavender [&::before]:hidden !font-sans !font-medium',
    'border-b-1 border-b-gray-300 !row-end-3',
  ),
  leafTh: clsx(
    '!bg-lavender !font-sans !font-medium',
    'border-b-1 border-b-gray-600 !row-start-3 !row-end-4',
  ),
  td: clsx('!p-0 !text-center !font-sans !text-sm'),
} as const;

const PLAN2_SUM_KEYS = [
  'drrRubW1',
  'drrRubW2',
  'drrRubW3',
  'drrRubW4',
  'drrRubW5',
] as const satisfies readonly ColumnSumAccessor[];

const PLAN2_COUNT_KEYS = [
  'drrW1',
  'drrW2',
  'drrW3',
  'drrW4',
  'drrW5',
] as const satisfies readonly ColumnSumAccessor[];

const Week5GroupHeader = () => {
  const days = useWeek5Days();
  return <>{`Неделя 5 (${days} дн.)`}</>;
};

function buildWeekGroup(weekKey: number) {
  const index = weekKey - 1;
  const sumKey = PLAN2_SUM_KEYS[index];
  const countKey = PLAN2_COUNT_KEYS[index];

  if (!sumKey || !countKey) return [];

  return [
    columnHelper.accessor((row) => row[sumKey] as number | null, {
      id: `plan_by_week2_w${weekKey}_sum`,
      header: ({ table }) => (
        <ColumnSumHeader accessor={sumKey} format="currency" totals={table.options.meta?.totals} />
      ),
      size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
      meta: {
        showSortIcon: true,
        thClassName: STYLES.leafTh,
        tdClassName: (row: MonthlyPlanningRow) =>
          clsx(STYLES.td, row.isDetailedByWeeks ? 'bg-white' : 'bg-gray-100'),
        fieldName: sumKey,
        disableCellSelection: true,
        getExportValue: (cell) => formatCurrencyRubNullable(cell.getValue()) ?? '—',
      },
      cell: (ctx) => {
        const value = ctx.getValue() as number | null;
        const { isDetailedByWeeks } = ctx.row.original;

        if (isDetailedByWeeks) {
          return (
            <EditableCell
              cell={ctx.cell}
              fieldName={sumKey}
              formatValue={(v) => formatValueOrDash(v, (value) => formatCurrencyRubNullable(value))}
              parseValue={parseRubValue}
            />
          );
        }

        return (
          <span className={CENTER_CELL_CLASS}>
            {formatValueOrDash(value, (v) => formatCurrencyRubNullable(v))}
          </span>
        );
      },
    }),
    columnHelper.accessor((row) => row[countKey] as number | null, {
      id: `plan_by_week2_w${weekKey}_count`,
      header: ({ table }) => (
        <ColumnSumHeader
          accessor={countKey}
          format="fractionPercent"
          totals={table.options.meta?.totals}
        />
      ),
      size: WIDTHS.XSM + SORT_ICON_COLUMN_WIDTH,
      meta: {
        showSortIcon: true,
        thClassName: STYLES.leafTh,
        tdClassName: (row: MonthlyPlanningRow) =>
          clsx(STYLES.td, row.isDetailedByWeeks ? 'bg-white' : 'bg-gray-100'),
        fieldName: countKey,
        disableCellSelection: true,
        getExportValue: (cell) =>
          formatFractionPercentNullable(cell.getValue() as number | null, 2) ?? '',
      },
      cell: (ctx) => {
        const value = ctx.getValue() as number | null;
        const { isDetailedByWeeks } = ctx.row.original;

        if (isDetailedByWeeks) {
          return (
            <EditableCell
              cell={ctx.cell}
              fieldName={countKey}
              formatValue={(v) =>
                formatValueOrDash(v, (value) => formatFractionPercentNullable(value, 2))
              }
              parseValue={parsePercentInput}
            />
          );
        }

        return (
          <span className={CENTER_CELL_CLASS}>
            {formatValueOrDash(value, (v) => formatFractionPercentNullable(v, 2))}
          </span>
        );
      },
    }),
  ];
}

const planByWeekBlockColumns = [
  columnHelper.group({
    id: 'plan_by_week2_week_1',
    header: 'Неделя 1',
    meta: {
      thClassName: STYLES.groupTh,
    },
    columns: buildWeekGroup(1),
  }),
  columnHelper.group({
    id: 'plan_by_week2_week_2',
    header: 'Неделя 2',
    meta: {
      thClassName: STYLES.groupTh,
    },
    columns: buildWeekGroup(2),
  }),
  columnHelper.group({
    id: 'plan_by_week2_week_3',
    header: 'Неделя 3',
    meta: {
      thClassName: STYLES.groupTh,
    },
    columns: buildWeekGroup(3),
  }),
  columnHelper.group({
    id: 'plan_by_week2_week_4',
    header: 'Неделя 4',
    meta: {
      thClassName: STYLES.groupTh,
    },
    columns: buildWeekGroup(4),
  }),
  columnHelper.group({
    id: 'plan_by_week2_week_5',
    header: () => <Week5GroupHeader />,
    size: WIDTHS.XL3 + SORT_ICON_COLUMN_WIDTH * 2,
    meta: {
      thClassName: STYLES.groupTh,
    },
    columns: buildWeekGroup(5),
  }),
];

const planByWeekColumnIds = [
  'plan_by_week2_w1_sum',
  'plan_by_week2_w1_count',
  'plan_by_week2_w2_sum',
  'plan_by_week2_w2_count',
  'plan_by_week2_w3_sum',
  'plan_by_week2_w3_count',
  'plan_by_week2_w4_sum',
  'plan_by_week2_w4_count',
  'plan_by_week2_w5_sum',
  'plan_by_week2_w5_count',
];

export const planByWeekBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'plan_by_week2',
  section: {
    id: 'plan_by_week2',
    label: 'План  дрр  по  неделям',
    barColor: 'var(--color-lavender)',
    defaultExpanded: true,
    columnIds: planByWeekColumnIds,
  },
  columns: planByWeekBlockColumns as ColumnDef<MonthlyPlanningRow>[],
};

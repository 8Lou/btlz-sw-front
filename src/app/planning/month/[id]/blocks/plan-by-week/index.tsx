import type { ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper, WIDTHS } from '../utils';
import { CENTER_CELL_CLASS } from '../constants';
import { formatCurrencyRub } from '@/utils/format';

const STYLES = {
  groupTh:
    '!bg-lavender [&::before]:hidden !font-sans !font-medium border-b-1 border-b-gray-300 !row-end-3',
  leafTh:
    '!bg-lavender !font-sans !font-medium border-b-1 border-b-gray-600 !row-start-3 !row-end-4',
  td: 'bg-gray-100 text-center',
} as const;

const PLAN2_SUM_KEYS = [
  'plan2_sum_w1',
  'plan2_sum_w2',
  'plan2_sum_w3',
  'plan2_sum_w4',
  'plan2_sum_w5',
] as const;

const PLAN2_COUNT_KEYS = [
  'plan2_count_w1',
  'plan2_count_w2',
  'plan2_count_w3',
  'plan2_count_w4',
  'plan2_count_w5',
] as const;

function buildWeekGroup(weekKey: number) {
  const index = weekKey - 1;
  const sumKey = PLAN2_SUM_KEYS[index] as keyof MonthlyPlanningRow;
  const countKey = PLAN2_COUNT_KEYS[index] as keyof MonthlyPlanningRow;
  return [
    columnHelper.accessor((row) => row[sumKey] as number, {
      id: `plan_by_week2_w${weekKey}_sum`,
      header: '0 ₽',
      enableSorting: false,
      size: WIDTHS.SM,
      meta: {
        thClassName: STYLES.leafTh,
        tdClassName: STYLES.td,
      },
      cell: ({ getValue }) => (
        <span className={CENTER_CELL_CLASS}>{formatCurrencyRub(getValue())}</span>
      ),
    }),
    columnHelper.accessor((row) => row[countKey] as number, {
      id: `plan_by_week2_w${weekKey}_count`,
      header: '0',
      enableSorting: false,
      size: WIDTHS.XSM,
      meta: {
        thClassName: STYLES.leafTh,
        tdClassName: STYLES.td,
      },
      cell: (ctx) => (
        <span className={CENTER_CELL_CLASS}>{ctx.getValue() ?? '0'}</span>
      ),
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
      header: 'Неделя 5 (4 дня)',
      size: WIDTHS.XL3,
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

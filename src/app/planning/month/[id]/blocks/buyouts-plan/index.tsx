import type { ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper, WIDTHS } from '../utils';
import { CENTER_CELL_CLASS } from '../constants';
import { formatCurrencyRub } from '@/utils/format';

const borderBottomLight = 'border-b-1 border-b-gray-300';
const borderBottomDark = 'border-b-1 border-b-gray-600';
const buyoutsPlanBorderRight = 'border-r border-r-gray-600';
const fontStyle = '!font-sans !font-medium';

const groupThClassName = `${borderBottomLight} !bg-lavender [&::before]:hidden ${fontStyle}`;
const groupThWithRightBorder = `${groupThClassName} ${buyoutsPlanBorderRight}`;
const leafThClassName = `${borderBottomDark} ${fontStyle} !bg-lavender`;
const leafThWithRightBorder = `${leafThClassName} ${buyoutsPlanBorderRight}`;

const tdClassName = 'bg-gray-100 text-center';

function buildWeekGroup(weekKey: number) {
  const sumKey = `buyouts_sum_w${weekKey}` as keyof MonthlyPlanningRow;
  const countKey = `buyouts_count_w${weekKey}` as keyof MonthlyPlanningRow;
  return [
    columnHelper.accessor((row) => row[sumKey] as number, {
      id: `buyouts_plan_w${weekKey}_sum`,
      header: '0 ₽',
      enableSorting: false,
      size: WIDTHS.SM,
      meta: {
        thClassName: leafThClassName,
        tdClassName: tdClassName,
      },
      cell: ({ getValue }) => (
        <span className={CENTER_CELL_CLASS}>{formatCurrencyRub(getValue())}</span>
      ),
    }),
    columnHelper.accessor((row) => row[countKey] as number, {
      id: `buyouts_plan_w${weekKey}_count`,
      header: '0',
      enableSorting: false,
      size: WIDTHS.XSM,
      meta: {
        thClassName: leafThClassName,
        tdClassName: tdClassName,
      },
      cell: (ctx) => (
        <span className={CENTER_CELL_CLASS}>{ctx.getValue() ?? '0'}</span>
      ),
    }),
  ];
}

const buyoutsPlanBlockColumns = [
  columnHelper.group({
    id: 'buyouts_plan_section',
    header: 'План по Выкупам',
    meta: {
      thClassName: groupThWithRightBorder,
    },
    columns: [
      columnHelper.group({
        id: 'buyouts_plan_week_1',
        header: 'Неделя 1',
        meta: {
          thClassName: groupThClassName,
        },
        columns: buildWeekGroup(1),
      }),
      columnHelper.group({
        id: 'buyouts_plan_week_2',
        header: 'Неделя 2',
        meta: {
          thClassName: groupThClassName,
        },
        columns: buildWeekGroup(2),
      }),
      columnHelper.group({
        id: 'buyouts_plan_week_3',
        header: 'Неделя 3',
        meta: {
          thClassName: groupThClassName,
        },
        columns: buildWeekGroup(3),
      }),
      columnHelper.group({
        id: 'buyouts_plan_week_4',
        header: 'Неделя 4',
        meta: {
          thClassName: groupThClassName,
        },
        columns: buildWeekGroup(4),
      }),
      columnHelper.group({
        id: 'buyouts_plan_week_5',
        header: 'Неделя 5 (4 дня)',
        size: WIDTHS.XL3,
        meta: {
          thClassName: groupThClassName,
        },
        columns: buildWeekGroup(5),
      }),
      columnHelper.group({
        id: 'buyouts_plan_month',
        header: 'Месяц',
        meta: {
          thClassName: groupThWithRightBorder,
        },
        columns: [
          columnHelper.accessor('buyouts_sum', {
            id: 'buyouts_plan_month_sum',
            header: '0 ₽',
            size: WIDTHS.SM,
            enableSorting: false,
            meta: {
              thClassName: leafThClassName,
              tdClassName: tdClassName,
            },
            cell: ({ getValue }) => (
              <span className={CENTER_CELL_CLASS}>{formatCurrencyRub(getValue())}</span>
            ),
          }),
          columnHelper.accessor('buyouts_count', {
            id: 'buyouts_plan_month_count',
            header: '0',
            enableSorting: false,
            size: WIDTHS.XSM,
            meta: {
              thClassName: leafThWithRightBorder,
              tdClassName: `${tdClassName} ${buyoutsPlanBorderRight}`,
            },
            cell: (ctx) => (
              <span className={CENTER_CELL_CLASS}>{ctx.getValue() ?? '0'}</span>
            ),
          }),
        ],
      }),
    ],
  }),
];

const buyoutsPlanColumnIds = [
  'buyouts_plan_w1_sum',
  'buyouts_plan_w1_count',
  'buyouts_plan_w2_sum',
  'buyouts_plan_w2_count',
  'buyouts_plan_w3_sum',
  'buyouts_plan_w3_count',
  'buyouts_plan_w4_sum',
  'buyouts_plan_w4_count',
  'buyouts_plan_w5_sum',
  'buyouts_plan_w5_count',
  'buyouts_plan_month_sum',
  'buyouts_plan_month_count',
];

export const buyoutsPlanBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'buyouts_plan',
  section: {
    id: 'buyouts_plan',
    label: 'План по Выкупам',
    barColor: 'var(--color-lavender)',
    defaultExpanded: true,
    columnIds: buyoutsPlanColumnIds,
  },
  columns: buyoutsPlanBlockColumns as ColumnDef<MonthlyPlanningRow>[],
};

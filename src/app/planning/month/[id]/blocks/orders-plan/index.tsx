'use client';

import type { ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import type { MonthlyPlanningTotals } from '../../model/MonthlyPlanningTotals';
import { columnHelper, SORT_ICON_COLUMN_WIDTH, WIDTHS } from '../utils';
import { CENTER_CELL_CLASS } from '../constants';
import clsx from 'clsx';
import { formatCurrencyRubNullable, formatNumber, formatValueOrDash } from '@/utils/format';
import { useWeek5Days } from '@/app/planning/month/[id]/lib/week-days';

const ordersPlanBorderBottomLight = 'border-b-1 border-b-gray-300';
const ordersPlanBorderBottomDark = 'border-b-1 border-b-gray-600';
const fontStyle = '!font-sans !font-medium';
const weekSeparatorBorder = 'border-r border-r-gray-600';

const ordersPlanGroupThClassName = clsx(
  ordersPlanBorderBottomLight,
  '!bg-coral-light',
  '[&::before]:hidden',
  fontStyle,
);
const ordersPlanLeafThClassName = clsx(ordersPlanBorderBottomDark, fontStyle, '!bg-coral-light');
const ordersPlanTdClassName = clsx('bg-gray-100', 'text-center');
const ordersPlanTdWithRightBorder = clsx(ordersPlanTdClassName, weekSeparatorBorder);

const WEEK_NAMES: Record<number, string> = {
  1: 'Неделя 1',
  2: 'Неделя 2',
  3: 'Неделя 3',
  4: 'Неделя 4',
  5: 'Неделя 5',
};

const Week5GroupHeader = () => {
  const days = useWeek5Days();
  return <>{`Неделя 5 (${days} дн.)`}</>;
};

function weekGroup(weekKey: number): ColumnDef<MonthlyPlanningRow, number>[] {
  const sumKey = `ordersSumW${weekKey}` as keyof MonthlyPlanningRow;
  const countKey = `ordersCountW${weekKey}` as keyof MonthlyPlanningRow;
  const totalsSumKey = `ordersSumW${weekKey}` as keyof MonthlyPlanningTotals;
  const totalsCountKey = `ordersCountW${weekKey}` as keyof MonthlyPlanningTotals;
  const weekName = WEEK_NAMES[weekKey] ?? `Неделя ${weekKey}`;

  return [
    columnHelper.accessor((row) => row[sumKey] as number, {
      id: `orders_plan_w${weekKey}_sum`,
      header: ({ table }) =>
        table.options.meta?.totals?.[totalsSumKey] == null
          ? '—'
          : formatCurrencyRubNullable(table.options.meta?.totals?.[totalsSumKey]),
      size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
      meta: {
        showSortIcon: true,
        thClassName: ordersPlanLeafThClassName,
        tdClassName: ordersPlanTdClassName,
        headerLabel: `Сумма (${weekName})`,
        getExportValue: (cell) => {
          const raw = cell.getValue();
          return typeof raw === 'number' ? (formatCurrencyRubNullable(raw) ?? '') : '';
        },
      },
      cell: ({ getValue }) => (
        <span className={CENTER_CELL_CLASS}>
          {formatValueOrDash(getValue(), (v) => formatCurrencyRubNullable(v))}
        </span>
      ),
    }),
    columnHelper.accessor((row) => row[countKey] as number, {
      id: `orders_plan_w${weekKey}_count`,
      header: ({ table }) => {
        const value = table.options.meta?.totals?.[totalsCountKey];
        return formatValueOrDash(value, (v) => formatNumber(v));
      },
      size: WIDTHS.XSM + SORT_ICON_COLUMN_WIDTH,
      meta: {
        showSortIcon: true,
        thClassName: ordersPlanLeafThClassName,
        tdClassName: ordersPlanTdWithRightBorder,
        headerLabel: `Кол-во (${weekName})`,
        getExportValue: (cell) => String(cell.getValue() ?? ''),
      },
      cell: ({ getValue }) => {
        const value = getValue();
        return (
          <span className={CENTER_CELL_CLASS}>
            {formatValueOrDash(value, (v) => formatNumber(v))}
          </span>
        );
      },
    }),
  ];
}

const ordersPlanBlockColumns = [
  columnHelper.group({
    id: 'orders_plan_section',
    header: 'План по Заказам',
    meta: {
      thClassName: ordersPlanGroupThClassName,
    },
    columns: [
      columnHelper.group({
        id: 'orders_plan_week_1',
        header: 'Неделя 1',
        meta: {
          thClassName: ordersPlanGroupThClassName,
        },
        columns: weekGroup(1),
      }),
      columnHelper.group({
        id: 'orders_plan_week_2',
        header: 'Неделя 2',
        meta: {
          thClassName: ordersPlanGroupThClassName,
        },
        columns: weekGroup(2),
      }),
      columnHelper.group({
        id: 'orders_plan_week_3',
        header: 'Неделя 3',
        meta: {
          thClassName: ordersPlanGroupThClassName,
        },
        columns: weekGroup(3),
      }),
      columnHelper.group({
        id: 'orders_plan_week_4',
        header: 'Неделя 4',
        meta: {
          thClassName: ordersPlanGroupThClassName,
        },
        columns: weekGroup(4),
      }),
      columnHelper.group({
        id: 'orders_plan_week_5',
        header: () => <Week5GroupHeader />,
        size: WIDTHS.XL3 + SORT_ICON_COLUMN_WIDTH * 2,
        meta: {
          thClassName: ordersPlanGroupThClassName,
        },
        columns: weekGroup(5),
      }),
      columnHelper.group({
        id: 'orders_plan_month',
        header: 'Месяц',
        meta: {
          thClassName: ordersPlanGroupThClassName,
        },
        columns: [
          columnHelper.accessor('ordersSum', {
            id: 'orders_plan_month_sum',
            header: ({ table }) =>
              table.options.meta?.totals?.ordersSum == null
                ? '—'
                : formatCurrencyRubNullable(table.options.meta?.totals?.ordersSum),
            size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
            meta: {
              showSortIcon: true,
              thClassName: ordersPlanLeafThClassName,
              tdClassName: ordersPlanTdClassName,
              headerLabel: 'Сумма (Месяц)',
              getExportValue: (cell) => {
                const raw = cell.getValue();
                return typeof raw === 'number' ? (formatCurrencyRubNullable(raw) ?? '') : '';
              },
            },
            cell: ({ getValue }) => (
              <span className={CENTER_CELL_CLASS}>
                {formatValueOrDash(getValue(), (v) => formatCurrencyRubNullable(v))}
              </span>
            ),
          }),
          columnHelper.accessor('ordersCount', {
            id: 'orders_plan_month_count',
            header: ({ table }) => {
              const value = table.options.meta?.totals?.ordersCount;
              return formatValueOrDash(value, (v) => formatNumber(v));
            },
            size: WIDTHS.XSM + SORT_ICON_COLUMN_WIDTH,
            meta: {
              showSortIcon: true,
              thClassName: ordersPlanLeafThClassName,
              tdClassName: ordersPlanTdWithRightBorder,
              headerLabel: 'Кол-во (Месяц)',
              getExportValue: (cell) => String(cell.getValue() ?? ''),
            },
            cell: ({ getValue }) => {
              const value = getValue();
              return (
                <span className={CENTER_CELL_CLASS}>
                  {formatValueOrDash(value, (v) => formatNumber(v))}
                </span>
              );
            },
          }),
        ],
      }),
    ],
  }),
];

const ordersPlanColumnIds = [
  'orders_plan_w1_sum',
  'orders_plan_w1_count',
  'orders_plan_w2_sum',
  'orders_plan_w2_count',
  'orders_plan_w3_sum',
  'orders_plan_w3_count',
  'orders_plan_w4_sum',
  'orders_plan_w4_count',
  'orders_plan_w5_sum',
  'orders_plan_w5_count',
  'orders_plan_month_sum',
  'orders_plan_month_count',
];

export const ordersPlanBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'orders_plan',
  section: {
    id: 'orders_plan',
    label: 'План по Заказам',
    barColor: 'var(--color-coral-light)',
    defaultExpanded: true,
    columnIds: ordersPlanColumnIds,
  },
  columns: ordersPlanBlockColumns as ColumnDef<MonthlyPlanningRow>[],
};

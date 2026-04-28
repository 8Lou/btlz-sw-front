'use client';

import type { ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '@/app/planning/month/[id]/blocks/types';
import type { MonthlyPlanningRow } from '@/app/planning/month/[id]/model/MonthlyPlanningRow';
import type { MonthlyPlanningTotals } from '@/app/planning/month/[id]/model/MonthlyPlanningTotals';
import {
  columnHelper,
  SORT_ICON_COLUMN_WIDTH,
  WIDTHS,
} from '@/app/planning/month/[id]/blocks/utils';
import { CENTER_CELL_CLASS } from '@/app/planning/month/[id]/blocks/constants';
import clsx from 'clsx';
import { formatCurrencyRubNullable, formatNumber, formatValueOrDash } from '@/utils/format';
import { useWeek5Days } from '@/app/planning/month/[id]/lib/week-days';

const borderBottomLight = 'border-b-1 border-b-gray-300';
const borderBottomDark = 'border-b-1 border-b-gray-600';
const weekSeparatorBorder = 'border-r border-r-gray-600';
const fontStyle = '!font-sans !font-medium';

const groupThClassName = clsx(borderBottomLight, fontStyle, '!bg-lavender', '[&::before]:hidden');
const groupThWithRightBorder = clsx(groupThClassName, weekSeparatorBorder);
const leafThClassName = clsx(borderBottomDark, fontStyle, '!bg-lavender');

const tdClassName = clsx('bg-gray-100', 'text-center');
const tdWithRightBorder = clsx(tdClassName, weekSeparatorBorder);

const BUYOUTS_WEEK_NAMES: Record<number, string> = {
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

function buildWeekGroup(weekKey: number) {
  const sumKey = `buyoutsSumW${weekKey}` as keyof MonthlyPlanningRow;
  const countKey = `buyoutsCountW${weekKey}` as keyof MonthlyPlanningRow;
  const totalsSumKey = `buyoutsSumW${weekKey}` as keyof MonthlyPlanningTotals;
  const totalsCountKey = `buyoutsCountW${weekKey}` as keyof MonthlyPlanningTotals;
  const weekName = BUYOUTS_WEEK_NAMES[weekKey] ?? `Неделя ${weekKey}`;
  return [
    columnHelper.accessor((row) => row[sumKey] as number, {
      id: `buyouts_plan_w${weekKey}_sum`,
      header: ({ table }) =>
        table.options.meta?.totals?.[totalsSumKey] == null
          ? '—'
          : formatCurrencyRubNullable(table.options.meta?.totals?.[totalsSumKey]),
      size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
      meta: {
        showSortIcon: true,
        thClassName: leafThClassName,
        tdClassName: tdClassName,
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
      id: `buyouts_plan_w${weekKey}_count`,
      header: ({ table }) => {
        const value = table.options.meta?.totals?.[totalsCountKey];
        return formatValueOrDash(value, (v) => formatNumber(v));
      },
      size: WIDTHS.XSM + SORT_ICON_COLUMN_WIDTH,
      meta: {
        showSortIcon: true,
        thClassName: leafThClassName,
        tdClassName: tdWithRightBorder,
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
          headerLabel: 'Неделя 1 (выкупы)',
        },
        columns: buildWeekGroup(1),
      }),
      columnHelper.group({
        id: 'buyouts_plan_week_2',
        header: 'Неделя 2',
        meta: {
          thClassName: groupThClassName,
          headerLabel: 'Неделя 2 (выкупы)',
        },
        columns: buildWeekGroup(2),
      }),
      columnHelper.group({
        id: 'buyouts_plan_week_3',
        header: 'Неделя 3',
        meta: {
          thClassName: groupThClassName,
          headerLabel: 'Неделя 3 (выкупы)',
        },
        columns: buildWeekGroup(3),
      }),
      columnHelper.group({
        id: 'buyouts_plan_week_4',
        header: 'Неделя 4',
        meta: {
          thClassName: groupThClassName,
          headerLabel: 'Неделя 4 (выкупы)',
        },
        columns: buildWeekGroup(4),
      }),
      columnHelper.group({
        id: 'buyouts_plan_week_5',
        header: () => <Week5GroupHeader />,
        size: WIDTHS.XL3 + SORT_ICON_COLUMN_WIDTH * 2,
        meta: {
          thClassName: groupThClassName,
          headerLabel: 'Неделя 5 (выкупы)',
        },
        columns: buildWeekGroup(5),
      }),
      columnHelper.group({
        id: 'buyouts_plan_month',
        header: 'Месяц',
        meta: {
          thClassName: groupThWithRightBorder,
          headerLabel: 'План месяц (выкупы)',
        },
        columns: [
          columnHelper.accessor('buyoutsSum', {
            id: 'buyouts_plan_month_sum',
            header: ({ table }) =>
              table.options.meta?.totals?.buyoutsSum == null
                ? '—'
                : formatCurrencyRubNullable(table.options.meta?.totals?.buyoutsSum),
            size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
            meta: {
              showSortIcon: true,
              thClassName: leafThClassName,
              tdClassName: tdClassName,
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
          columnHelper.accessor('buyoutsCount', {
            id: 'buyouts_plan_month_count',
            header: ({ table }) => {
              const value = table.options.meta?.totals?.buyoutsCount;
              return formatValueOrDash(value, (v) => formatNumber(v));
            },
            size: WIDTHS.XSM + SORT_ICON_COLUMN_WIDTH,
            meta: {
              showSortIcon: true,
              thClassName: clsx(leafThClassName, weekSeparatorBorder),
              tdClassName: tdWithRightBorder,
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

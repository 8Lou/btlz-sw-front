'use client';

import type { ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import type { MonthlyPlanningTotals } from '../../model/MonthlyPlanningTotals';
import {
  columnHelper,
  getColumnSortIconState,
  type PlanningTotalsHeaderContext,
  SORT_ICON_COLUMN_WIDTH,
  WIDTHS,
} from '../utils';
import { CENTER_CELL_CLASS } from '../constants';
import clsx from 'clsx';
import { formatCurrencyRub, formatCurrencyRubNullable, formatNumber } from '@/utils/format';
import { useWeek5Days } from '@/app/planning/month/[id]/lib/week-days';
import SortIcon from '@/shared/ui/table/SortIcon';

const STYLES = {
  headerSub: clsx(
    'h-full min-h-7.5 flex items-center justify-center font-medium text-sm',
    'leading-[100%]',
  ),
  cell: clsx('w-full h-full flex items-center justify-center'),
  thBase: clsx(
    '!bg-coral-light !font-sans !p-0 [&::before]:hidden !h-7.5 !min-h-7.5',
    'flex flex-col',
  ),
  tdBase: clsx('bg-gray-100', 'text-center'),
} as const;

const groupThClassName =
  '!bg-coral-light [&::before]:hidden !border-b !border-gray-300 !max-h-15 !min-h-7.5 !font-sans !font-medium !text-sm !leading-[120%] !text-center !p-0';
const periodGroupThClassName =
  'bg-coral-light! [&::before]:hidden border-b! border-gray-300! h-7.5! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0!';

const Week5DaysSuffix = () => {
  const days = useWeek5Days();

  return <>{` (${days} дн.)`}</>;
};

interface OrdersLeafConfig {
  id: string;
  fieldName: keyof MonthlyPlanningRow;
  totalsKey: keyof MonthlyPlanningTotals;
  format: 'rub' | 'number';
  withRightBorder?: boolean;
  exportLabel: string;
}

const LEAF_CONFIGS: OrdersLeafConfig[] = [
  ...[1, 2, 3, 4].flatMap((w) => [
    {
      id: `orders_plan_w${w}_sum`,
      fieldName: `ordersSumW${w}` as keyof MonthlyPlanningRow,
      totalsKey: `ordersSumW${w}` as keyof MonthlyPlanningTotals,
      format: 'rub' as const,
      exportLabel: `Сумма (Неделя ${w})`,
    },
    {
      id: `orders_plan_w${w}_count`,
      fieldName: `ordersCountW${w}` as keyof MonthlyPlanningRow,
      totalsKey: `ordersCountW${w}` as keyof MonthlyPlanningTotals,
      format: 'number' as const,
      withRightBorder: true,
      exportLabel: `Кол-во (Неделя ${w})`,
    },
  ]),
  {
    id: 'orders_plan_w5_sum',
    fieldName: 'ordersSumW5',
    totalsKey: 'ordersSumW5',
    format: 'rub',
    exportLabel: 'Сумма (Неделя 5)',
  },
  {
    id: 'orders_plan_w5_count',
    fieldName: 'ordersCountW5',
    totalsKey: 'ordersCountW5',
    format: 'number',
    withRightBorder: true,
    exportLabel: 'Кол-во (Неделя 5)',
  },
  {
    id: 'orders_plan_month_sum',
    fieldName: 'ordersSum',
    totalsKey: 'ordersSum',
    format: 'rub',
    exportLabel: 'Сумма (Месяц)',
  },
  {
    id: 'orders_plan_month_count',
    fieldName: 'ordersCount',
    totalsKey: 'ordersCount',
    format: 'number',
    withRightBorder: true,
    exportLabel: 'Кол-во (Месяц)',
  },
];

function renderTotalsHeader(config: OrdersLeafConfig) {
  // eslint-disable-next-line react/display-name
  return ({ column, table }: PlanningTotalsHeaderContext) => {
    const sortState = getColumnSortIconState(column);
    const canSort = column.getCanSort();
    const sortHandler = column.getToggleSortingHandler();
    const totalRaw = table.options.meta?.totals?.[config.totalsKey];
    const totalNum = typeof totalRaw === 'number' ? totalRaw : 0;
    const totalText =
      config.format === 'rub' ? formatCurrencyRub(totalNum) : formatNumber(totalNum);

    const headerClass = clsx('!bg-coral-light', STYLES.headerSub);

    return (
      <div
        className={clsx(
          headerClass,
          'flex h-full w-full flex-row items-center',
          canSort && 'cursor-pointer',
        )}
        onClick={canSort ? sortHandler : undefined}
        role={canSort ? 'button' : undefined}
        tabIndex={canSort ? 0 : undefined}
      >
        <div className="min-h-0 min-w-0 flex-1" aria-hidden />
        <div className="flex min-h-0 min-w-0 shrink items-center justify-center px-1">
          {totalText}
        </div>
        <div className="flex min-h-0 min-w-0 flex-1 items-center justify-end pr-0.5">
          {canSort ? <SortIcon width={14} height={14} sortState={sortState} /> : null}
        </div>
      </div>
    );
  };
}

const ordersPlanLeafColumns = LEAF_CONFIGS.map((config) =>
  columnHelper.accessor((row) => row[config.fieldName] as number, {
    id: config.id,
    header: renderTotalsHeader(config),
    size:
      config.format === 'rub'
        ? WIDTHS.SM + SORT_ICON_COLUMN_WIDTH
        : WIDTHS.XSM + SORT_ICON_COLUMN_WIDTH,
    meta: {
      showSortIcon: false,
      thClassName: clsx(STYLES.thBase, config.withRightBorder, 'border-t! border-t-gray-300!'),
      tdClassName: clsx(STYLES.tdBase, config.withRightBorder),
      headerLabel: config.exportLabel,
      getExportValue: (cell) => {
        const raw = cell.getValue();

        if (typeof raw !== 'number') return '';

        return config.format === 'rub' ? (formatCurrencyRubNullable(raw) ?? '') : String(raw);
      },
    },
    cell: ({ getValue }) =>
      config.format === 'rub' ? (
        <span className={CENTER_CELL_CLASS}>{formatCurrencyRubNullable(getValue())}</span>
      ) : (
        <span className={CENTER_CELL_CLASS}>{formatNumber(getValue() ?? 0)}</span>
      ),
  }),
);

const ordersPlanWeekGroupColumns = [1, 2, 3, 4].map((week) =>
  columnHelper.group({
    id: `orders_plan_w${week}`,
    header: `Неделя ${week}`,
    meta: {
      thClassName: periodGroupThClassName,
    },
    columns: [
      ordersPlanLeafColumns.find((column) => column.id === `orders_plan_w${week}_sum`)!,
      ordersPlanLeafColumns.find((column) => column.id === `orders_plan_w${week}_count`)!,
    ],
  }),
);

const ordersPlanWeek5GroupColumn = columnHelper.group({
  id: 'orders_plan_w5',
  header: () => (
    <>
      Нед. 5<Week5DaysSuffix />
    </>
  ),
  meta: {
    thClassName: periodGroupThClassName,
  },
  columns: [
    ordersPlanLeafColumns.find((column) => column.id === 'orders_plan_w5_sum')!,
    ordersPlanLeafColumns.find((column) => column.id === 'orders_plan_w5_count')!,
  ],
});

const ordersPlanMonthGroupColumn = columnHelper.group({
  id: 'orders_plan_month',
  header: 'Месяц',
  meta: {
    thClassName: periodGroupThClassName,
  },
  columns: [
    ordersPlanLeafColumns.find((column) => column.id === 'orders_plan_month_sum')!,
    ordersPlanLeafColumns.find((column) => column.id === 'orders_plan_month_count')!,
  ],
});

const ordersPlanGroupColumn = columnHelper.group({
  id: 'orders_plan_section',
  header: 'План по Заказам',
  meta: {
    thClassName: groupThClassName,
  },
  columns: [...ordersPlanWeekGroupColumns, ordersPlanWeek5GroupColumn, ordersPlanMonthGroupColumn],
});

// Понедельные колонки сворачиваются вместе с секцией. Месячный итог
// (orders_plan_month_*) всегда виден — он не входит в columnIds.
const ordersPlanWeeklyColumnIds = [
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
];

export const ordersPlanBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'orders_plan',
  section: {
    id: 'orders_plan',
    label: 'План по заказам (понедельно)',
    barColor: 'var(--color-coral-light)',
    defaultExpanded: true,
    columnIds: ordersPlanWeeklyColumnIds,
  },
  columns: [ordersPlanGroupColumn] as ColumnDef<MonthlyPlanningRow>[],
};

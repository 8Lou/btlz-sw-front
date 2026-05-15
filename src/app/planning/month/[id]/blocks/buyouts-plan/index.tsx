'use client';

import type { ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '@/app/planning/month/[id]/blocks/types';
import type { MonthlyPlanningRow } from '@/app/planning/month/[id]/model/MonthlyPlanningRow';
import type { MonthlyPlanningTotals } from '@/app/planning/month/[id]/model/MonthlyPlanningTotals';
import {
  columnHelper,
  getColumnSortIconState,
  type PlanningTotalsHeaderContext,
  SORT_ICON_COLUMN_WIDTH,
  WIDTHS,
} from '@/app/planning/month/[id]/blocks/utils';
import { CENTER_CELL_CLASS } from '@/app/planning/month/[id]/blocks/constants';
import clsx from 'clsx';
import { formatCurrencyRub, formatCurrencyRubNullable, formatNumber } from '@/utils/format';
import { useWeek5Days } from '@/app/planning/month/[id]/lib/week-days';
import SortIcon from '@/shared/ui/table/SortIcon';

const weekSeparatorBorder = 'border-r! border-r-gray-600!';

// Стили заимствованы из plan-drr — единый формат шапки.
const STYLES = {
  headerSub: clsx(
    'h-full min-h-7.5 flex items-center justify-center font-medium text-sm',
    'leading-[100%]',
  ),
  cell: clsx('w-full h-full flex items-center justify-center'),
  thBase: clsx(
    '!bg-lavender !font-sans !p-0 [&::before]:hidden !h-7.5 !min-h-7.5',
    'flex flex-col',
  ),
  tdBase: clsx('bg-gray-100', 'text-center'),
} as const;

const groupThClassName =
  '!bg-lavender [&::before]:hidden !border-b !border-gray-300 !max-h-15 !min-h-7.5 !font-sans !font-medium !text-sm !leading-[120%] !text-center !p-0';
const periodGroupThClassName =
  '!bg-lavender [&::before]:hidden !border-b !border-gray-300 !h-7.5 !font-sans !font-medium !text-sm !leading-[120%] !text-center !p-0';

const Week5DaysSuffix = () => {
  const days = useWeek5Days();

  return <>{` (${days} дн.)`}</>;
};

interface BuyoutsLeafConfig {
  id: string;
  fieldName: keyof MonthlyPlanningRow;
  totalsKey: keyof MonthlyPlanningTotals;
  format: 'rub' | 'number';
  /** Чёткий разделитель справа (например, в конце пары неделя/месяц). */
  withRightBorder?: boolean;
  exportLabel: string;
}

const LEAF_CONFIGS: BuyoutsLeafConfig[] = [
  ...[1, 2, 3, 4].flatMap((w) => [
    {
      id: `buyouts_plan_w${w}_sum`,
      fieldName: `buyoutsSumW${w}` as keyof MonthlyPlanningRow,
      totalsKey: `buyoutsSumW${w}` as keyof MonthlyPlanningTotals,
      format: 'rub' as const,
      exportLabel: `Сумма (Неделя ${w})`,
    },
    {
      id: `buyouts_plan_w${w}_count`,
      fieldName: `buyoutsCountW${w}` as keyof MonthlyPlanningRow,
      totalsKey: `buyoutsCountW${w}` as keyof MonthlyPlanningTotals,
      format: 'number' as const,
      withRightBorder: true,
      exportLabel: `Кол-во (Неделя ${w})`,
    },
  ]),
  {
    id: 'buyouts_plan_w5_sum',
    fieldName: 'buyoutsSumW5',
    totalsKey: 'buyoutsSumW5',
    format: 'rub',
    exportLabel: 'Сумма (Неделя 5)',
  },
  {
    id: 'buyouts_plan_w5_count',
    fieldName: 'buyoutsCountW5',
    totalsKey: 'buyoutsCountW5',
    format: 'number',
    withRightBorder: true,
    exportLabel: 'Кол-во (Неделя 5)',
  },
  {
    id: 'buyouts_plan_month_sum',
    fieldName: 'buyoutsSum',
    totalsKey: 'buyoutsSum',
    format: 'rub',
    exportLabel: 'Сумма (Месяц)',
  },
  {
    id: 'buyouts_plan_month_count',
    fieldName: 'buyoutsCount',
    totalsKey: 'buyoutsCount',
    format: 'number',
    withRightBorder: true,
    exportLabel: 'Кол-во (Месяц)',
  },
];

function renderTotalsHeader(config: BuyoutsLeafConfig) {
  // eslint-disable-next-line react/display-name
  return ({ column, table }: PlanningTotalsHeaderContext) => {
    const sortState = getColumnSortIconState(column);
    const canSort = column.getCanSort();
    const sortHandler = column.getToggleSortingHandler();
    const totalRaw = table.options.meta?.totals?.[config.totalsKey];
    const totalNum = typeof totalRaw === 'number' ? totalRaw : 0;
    const totalText =
      config.format === 'rub' ? formatCurrencyRub(totalNum) : formatNumber(totalNum);

    const headerClass = clsx('!bg-lavender', STYLES.headerSub);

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

const buyoutsPlanLeafColumns = LEAF_CONFIGS.map((config, index) =>
  columnHelper.accessor((row) => row[config.fieldName] as number, {
    id: config.id,
    header: renderTotalsHeader(config),
    size:
      config.format === 'rub'
        ? WIDTHS.SM + SORT_ICON_COLUMN_WIDTH
        : WIDTHS.XSM + SORT_ICON_COLUMN_WIDTH,
    meta: {
      showSortIcon: false,
      thClassName: clsx(
        STYLES.thBase,
        index === LEAF_CONFIGS.length - 1 && weekSeparatorBorder,
        'border-t! border-t-gray-300!',
      ),
      tdClassName: clsx(STYLES.tdBase, config.withRightBorder && weekSeparatorBorder),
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

const buyoutsPlanWeekGroupColumns = [1, 2, 3, 4].map((week) =>
  columnHelper.group({
    id: `buyouts_plan_w${week}`,
    header: `Неделя ${week}`,
    meta: {
      thClassName: periodGroupThClassName,
    },
    columns: [
      buyoutsPlanLeafColumns.find((column) => column.id === `buyouts_plan_w${week}_sum`)!,
      buyoutsPlanLeafColumns.find((column) => column.id === `buyouts_plan_w${week}_count`)!,
    ],
  }),
);

const buyoutsPlanWeek5GroupColumn = columnHelper.group({
  id: 'buyouts_plan_w5',
  header: () => (
    <>
      Нед. 5<Week5DaysSuffix />
    </>
  ),
  meta: {
    thClassName: periodGroupThClassName,
  },
  columns: [
    buyoutsPlanLeafColumns.find((column) => column.id === 'buyouts_plan_w5_sum')!,
    buyoutsPlanLeafColumns.find((column) => column.id === 'buyouts_plan_w5_count')!,
  ],
});

const buyoutsPlanMonthGroupColumn = columnHelper.group({
  id: 'buyouts_plan_month',
  header: 'Месяц',
  meta: {
    thClassName: clsx(periodGroupThClassName, 'border-r! border-r-gray-600!'),
  },
  columns: [
    buyoutsPlanLeafColumns.find((column) => column.id === 'buyouts_plan_month_sum')!,
    buyoutsPlanLeafColumns.find((column) => column.id === 'buyouts_plan_month_count')!,
  ],
});

const buyoutsPlanGroupColumn = columnHelper.group({
  id: 'buyouts_plan_section',
  header: 'План по Выкупам',
  meta: {
    thClassName: clsx(groupThClassName, weekSeparatorBorder),
  },
  columns: [
    ...buyoutsPlanWeekGroupColumns,
    buyoutsPlanWeek5GroupColumn,
    buyoutsPlanMonthGroupColumn,
  ],
});

// Понедельные колонки сворачиваются вместе с секцией. Месячный итог
// (buyouts_plan_month_*) всегда виден — он не входит в columnIds.
const buyoutsPlanWeeklyColumnIds = [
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
];

export const buyoutsPlanBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'buyouts_plan',
  section: {
    id: 'buyouts_plan',
    label: 'План по выкупам (понедельно)',
    barColor: 'var(--color-lavender)',
    defaultExpanded: true,
    columnIds: buyoutsPlanWeeklyColumnIds,
  },
  columns: [buyoutsPlanGroupColumn] as ColumnDef<MonthlyPlanningRow>[],
};

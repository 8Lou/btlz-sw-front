'use client';

import type { Column, ColumnDef, Table } from '@tanstack/react-table';
import type { PlanningTableBlock } from '@/app/planning/month/[id]/blocks/types';
import type { MonthlyPlanningRow } from '@/app/planning/month/[id]/model/MonthlyPlanningRow';
import {
  columnHelper,
  getColumnSortIconState,
  SORT_ICON_COLUMN_WIDTH,
  WIDTHS,
} from '@/app/planning/month/[id]/blocks/utils';
import { CENTER_CELL_CLASS } from '@/app/planning/month/[id]/blocks/constants';
import {
  formatCurrencyRubNullable,
  formatFractionPercentNullable,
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
import SortIcon from '@/shared/ui/table/SortIcon';
import { PLAN_MONTH_INPUT_LIMITS, withMaxValue } from '../inputLimits';

const weekSeparatorBorder = 'border-r border-r-gray-600';

// Стили заимствованы из plan-drr — единый формат шапки.
const STYLES = {
  headerSub: clsx(
    'h-full min-h-7.5 flex items-center justify-center font-medium text-sm',
    'leading-[100%]',
  ),
  thBase: clsx(
    '!bg-lavender !font-sans !p-0 [&::before]:hidden !h-7.5 !min-h-7.5',
    'flex flex-col',
  ),
  td: clsx('!p-0 !text-center !font-sans !text-sm'),
  tdWithSeparator: clsx('!p-0 !text-center !font-sans !text-sm', weekSeparatorBorder),
} as const;

const groupThClassName =
  '!bg-lavender [&::before]:hidden !border-b !border-gray-300 !max-h-15 !min-h-7.5 !font-sans !font-medium !text-sm !leading-[120%] !text-center !p-0';
const periodGroupThClassName =
  '!bg-lavender [&::before]:hidden !border-b !border-gray-300 !h-7.5 !font-sans !font-medium !text-sm !leading-[120%] !text-center !p-0';

const Week5DaysSuffix = () => {
  const days = useWeek5Days();

  return <>{` (${days} дн.)`}</>;
};

interface PlanByWeekLeafConfig {
  id: string;
  fieldName: keyof MonthlyPlanningRow;
  format: 'rub' | 'percent';
  withRightBorder?: boolean;
  maxValue: number;
}

const LEAF_CONFIGS: PlanByWeekLeafConfig[] = [
  ...[1, 2, 3, 4].flatMap((w) => [
    {
      id: `plan_by_week2_w${w}_sum`,
      fieldName: `drrRubW${w}` as keyof MonthlyPlanningRow,
      format: 'rub' as const,
      maxValue: PLAN_MONTH_INPUT_LIMITS.adExpenseRub,
    },
    {
      id: `plan_by_week2_w${w}_count`,
      fieldName: `drrW${w}` as keyof MonthlyPlanningRow,
      format: 'percent' as const,
      withRightBorder: true,
      maxValue: PLAN_MONTH_INPUT_LIMITS.percent,
    },
  ]),
  {
    id: 'plan_by_week2_w5_sum',
    fieldName: 'drrRubW5',
    format: 'rub',
    maxValue: PLAN_MONTH_INPUT_LIMITS.adExpenseRub,
  },
  {
    id: 'plan_by_week2_w5_count',
    fieldName: 'drrW5',
    format: 'percent',
    withRightBorder: true,
    maxValue: PLAN_MONTH_INPUT_LIMITS.percent,
  },
];

function renderTotalsHeader(config: PlanByWeekLeafConfig) {
  // eslint-disable-next-line react/display-name
  return ({
    column,
    table,
  }: {
    column: Column<MonthlyPlanningRow, unknown>;
    table: Table<MonthlyPlanningRow>;
  }) => {
    const sortState = getColumnSortIconState(column);
    const canSort = column.getCanSort();
    const sortHandler = column.getToggleSortingHandler();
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
          <ColumnSumHeader
            accessor={config.fieldName as ColumnSumAccessor}
            format={config.format === 'rub' ? 'currency' : 'fractionPercent'}
            fractionDigits={config.format === 'percent' ? 2 : undefined}
            totals={table.options.meta?.totals}
          />
        </div>
        <div className="flex min-h-0 min-w-0 flex-1 items-center justify-end pr-0.5">
          {canSort ? <SortIcon width={14} height={14} sortState={sortState} /> : null}
        </div>
      </div>
    );
  };
}

const planByWeekLeafColumns = LEAF_CONFIGS.map((config) =>
  columnHelper.accessor((row) => row[config.fieldName] as number | null, {
    id: config.id,
    header: renderTotalsHeader(config),
    size:
      config.format === 'rub'
        ? WIDTHS.SM + SORT_ICON_COLUMN_WIDTH
        : WIDTHS.XSM + SORT_ICON_COLUMN_WIDTH,
    meta: {
      showSortIcon: false,
      thClassName: clsx(STYLES.thBase, config.withRightBorder, 'border-t! border-t-gray-300!'),
      tdClassName: (row: MonthlyPlanningRow) =>
        clsx(
          config.withRightBorder ? STYLES.tdWithSeparator : STYLES.td,
          row.isDetailedByWeeks ? 'bg-white' : 'bg-gray-100',
        ),
      fieldName: config.fieldName,
      parseValue: withMaxValue(
        config.format === 'rub' ? parseRubValue : parsePercentInput,
        config.maxValue,
      ),
      getExportValue: (cell) =>
        config.format === 'rub'
          ? (formatCurrencyRubNullable(cell.getValue()) ?? '')
          : (formatFractionPercentNullable(cell.getValue(), 2) ?? ''),
    },
    cell: (ctx) => {
      const value = ctx.getValue();
      const { isDetailedByWeeks } = ctx.row.original;

      if (isDetailedByWeeks) {
        return (
          <EditableCell
            cell={ctx.cell}
            fieldName={config.fieldName}
            formatValue={
              config.format === 'rub'
                ? formatCurrencyRubNullable
                : (v) => formatFractionPercentNullable(v, 2)
            }
            parseValue={config.format === 'rub' ? parseRubValue : parsePercentInput}
            maxValue={config.maxValue}
          />
        );
      }

      return (
        <span className={CENTER_CELL_CLASS}>
          {config.format === 'rub'
            ? formatCurrencyRubNullable(value)
            : formatFractionPercentNullable(value, 2)}
        </span>
      );
    },
  }),
);

const planByWeekWeekGroupColumns = [1, 2, 3, 4].map((week) =>
  columnHelper.group({
    id: `plan_by_week2_w${week}`,
    header: `Неделя ${week}`,
    meta: {
      thClassName: periodGroupThClassName,
    },
    columns: [
      planByWeekLeafColumns.find((column) => column.id === `plan_by_week2_w${week}_sum`)!,
      planByWeekLeafColumns.find((column) => column.id === `plan_by_week2_w${week}_count`)!,
    ],
  }),
);

const planByWeekWeek5GroupColumn = columnHelper.group({
  id: 'plan_by_week2_w5',
  header: () => (
    <>
      Нед. 5<Week5DaysSuffix />
    </>
  ),
  meta: {
    thClassName: periodGroupThClassName,
  },
  columns: [
    planByWeekLeafColumns.find((column) => column.id === 'plan_by_week2_w5_sum')!,
    planByWeekLeafColumns.find((column) => column.id === 'plan_by_week2_w5_count')!,
  ],
});

const planByWeekGroupColumn = columnHelper.group({
  id: 'plan_by_week2_section',
  header: 'План ДРР по неделям',
  meta: {
    thClassName: groupThClassName,
  },
  columns: [...planByWeekWeekGroupColumns, planByWeekWeek5GroupColumn],
});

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
    label: 'План ДРР (понедельно)',
    barColor: 'var(--color-lavender)',
    defaultExpanded: true,
    columnIds: planByWeekColumnIds,
  },
  columns: [planByWeekGroupColumn] as ColumnDef<MonthlyPlanningRow>[],
};

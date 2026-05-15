'use client';

import type { ReactNode } from 'react';
import type { CellContext, Column, ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '@/app/planning/month/[id]/blocks/types';
import type { MonthlyPlanningRow } from '@/app/planning/month/[id]/model/MonthlyPlanningRow';
import {
  columnHelper,
  getColumnSortIconState,
  SORT_ICON_COLUMN_WIDTH,
  WIDTHS,
} from '@/app/planning/month/[id]/blocks/utils';
import EditableCell from '@/app/planning/month/[id]/ui/cells/EditableCell';
import {
  formatCurrencyRubNullable,
  formatFractionPercentNullable,
  formatNumberNullable,
  formatSignedFractionPercentDelta,
  formatValueOrDash,
  parseNumberValue,
  parseRubValue,
} from '@/utils/format';
import {
  getDynamicsBackgroundClassName,
  getDynamicsBgStyleForRow,
} from '@/app/planning/month/[id]/lib/dynamics-formatting';
import { useTableData } from '@/app/planning/month/[id]/context/TableDataContext';
import {
  ColumnSumHeader,
  type ColumnSumAccessor,
} from '@/app/planning/month/[id]/ui/ColumnSumHeader';
import { CELL_FORMAT, type CellFormat } from '@/app/planning/month/[id]/blocks/constants';
import { useWeek5Days } from '@/app/planning/month/[id]/lib/week-days';
import clsx from 'clsx';
import { PlanningTwoRowSortHeader } from '@/app/planning/month/[id]/ui/PlanningTwoRowSortHeader';
import type { MonthlyPlanningTotals } from '@/app/planning/month/[id]/model/MonthlyPlanningTotals';
import { WeekPercentCell } from './ui/WeekPercentCell';
import { WeekPercentHeader } from './ui/WeekPercentHeader';
import { WEEK_PERCENT_FIELDS } from './weekPercentShared';
import { PLAN_MONTH_INPUT_LIMITS, withMaxValue } from '../inputLimits';

const weekSeparatorBorder = 'border-r border-r-gray-600';

const WEEK_COLUMN_IDS = {
  ALL_WEEKS: 6,
  ORDERS_DYNAMICS: 7,
} as const;

const WEEK_CONFIG = {
  columnWidth: 100 + SORT_ICON_COLUMN_WIDTH,
  percentColumnWidth: WIDTHS.XSM + SORT_ICON_COLUMN_WIDTH,
} as const;

const groupThClassName =
  '!bg-weekly-header [&::before]:hidden !border-b !border-gray-300 !max-h-15 !min-h-7.5 !font-sans !font-medium !text-sm !leading-[120%] !text-center !p-0';

const weeklyPeriodGroupThClassName =
  '!bg-weekly-header [&::before]:hidden !border-b !border-gray-300 !h-7.5 !font-sans !font-medium !text-sm !leading-[120%] !text-center !p-0';

const STYLES = {
  headerMain: clsx(
    'box-border flex h-7.5 w-full min-w-0 shrink-0 items-center justify-center',
    'border-b border-gray-300 font-medium text-sm leading-[120%] whitespace-pre-line',
  ),
  headerSub: clsx(
    'relative flex h-7.5 min-h-0 w-full min-w-0 flex-1 items-center justify-center font-medium text-sm',
  ),
  cell: clsx('w-full h-full min-h-full flex items-center justify-center'),
  thBase: clsx(
    'font-sans! p-0! [&::before]:hidden',
    'flex min-h-0 w-full flex-col !items-stretch overflow-visible',
  ),
  tdBase: clsx('!p-0 !text-center !font-sans !text-sm'),
  headerMainWeekly: clsx('!bg-weekly-header'),
  headerSubWeekly: clsx('!bg-weekly-header'),
  thWeekly: clsx('!bg-weekly-header'),
} as const;

type EditMode = 'byWeeks' | 'byMonth' | false;

interface WeekColumnConfig {
  id: number;
  name: ReactNode;
  fieldName: ColumnSumAccessor;
  editMode: EditMode;
  formatType: CellFormat;
  /** false — только read-only (дин. заказов); иначе колонки плана с EditableCell по режиму editMode */
  editable: boolean;
}
const WEEK_HEADER_LABELS: Record<number, string> = {
  1: 'Неделя 1 (понедельный)',
  2: 'Неделя 2 (понедельный)',
  3: 'Неделя 3 (понедельный)',
  4: 'Неделя 4 (понедельный)',
  5: 'Неделя 5 (понедельный)',
  [WEEK_COLUMN_IDS.ALL_WEEKS]: 'План месяц (понедельный)',
  [WEEK_COLUMN_IDS.ORDERS_DYNAMICS]: 'Динамика',
};

const Week5DaysSuffix = () => {
  const days = useWeek5Days();

  return <>{` (${days} дн.)`}</>;
};

const WEEKS: WeekColumnConfig[] = [
  {
    id: 1,
    name: 'Неделя 1',
    fieldName: 'planMonthW1',
    editMode: 'byWeeks',
    formatType: CELL_FORMAT.RUB,
    editable: true,
  },
  {
    id: 2,
    name: 'Неделя 2',
    fieldName: 'planMonthW2',
    editMode: 'byWeeks',
    formatType: CELL_FORMAT.RUB,
    editable: true,
  },
  {
    id: 3,
    name: 'Неделя 3',
    fieldName: 'planMonthW3',
    editMode: 'byWeeks',
    formatType: CELL_FORMAT.RUB,
    editable: true,
  },
  {
    id: 4,
    name: 'Неделя 4',
    fieldName: 'planMonthW4',
    editMode: 'byWeeks',
    formatType: CELL_FORMAT.RUB,
    editable: true,
  },
  {
    id: 5,
    name: (
      <>
        Нед. 5
        <Week5DaysSuffix />
      </>
    ),
    fieldName: 'planMonthW5',
    editMode: 'byWeeks',
    formatType: CELL_FORMAT.RUB,
    editable: true,
  },
  {
    id: WEEK_COLUMN_IDS.ALL_WEEKS,
    name: 'План месяц',
    fieldName: 'planMonth',
    editMode: 'byMonth',
    formatType: CELL_FORMAT.RUB,
    editable: true,
  },
  {
    id: WEEK_COLUMN_IDS.ORDERS_DYNAMICS,
    name: 'Динамика',
    fieldName: 'ordersDynamicsPrevMonth',
    editMode: false,
    formatType: CELL_FORMAT.PERCENT,
    editable: false,
  },
];

const WeekHeader = ({
  week,
  column,
  totals,
  headerLayout = 'full',
}: {
  week: WeekColumnConfig;
  column: Column<MonthlyPlanningRow, unknown>;
  totals?: MonthlyPlanningTotals;
  headerLayout?: 'full' | 'totalsOnly';
}) => {
  const { filters } = useTableData();
  const isDynamics = week.id === WEEK_COLUMN_IDS.ORDERS_DYNAMICS;
  const planType = filters?.planType;
  const isRubMode = !planType || planType.endsWith('_sum');
  const format = isDynamics ? 'signedFractionPercentDelta' : isRubMode ? 'currency' : 'number';

  const sortState = getColumnSortIconState(column);
  const canSort = column.getCanSort();
  const sortHandler = column.getToggleSortingHandler();

  return (
    <PlanningTwoRowSortHeader
      title={week.name}
      titleClassName={clsx(STYLES.headerMain, STYLES.headerMainWeekly)}
      subRowClassName={clsx(STYLES.headerSub, STYLES.headerSubWeekly)}
      subContent={
        <ColumnSumHeader
          accessor={week.fieldName}
          format={format}
          fractionDigits={isDynamics ? 1 : undefined}
          totals={totals}
          className="min-w-0 max-w-full px-1 text-center"
        />
      }
      canSort={canSort}
      sortState={sortState}
      onSortClick={sortHandler}
      subRowOnly={headerLayout === 'totalsOnly'}
    />
  );
};

interface WeekCellProps {
  ctx: CellContext<MonthlyPlanningRow, number | null>;
  week: WeekColumnConfig;
  isDynamics: boolean;
}

const WeekCell = ({ ctx, week, isDynamics }: WeekCellProps) => {
  const value = ctx.getValue();
  const { isDetailedByWeeks } = ctx.row.original;
  const { filters } = useTableData();
  const planType = filters?.planType;
  const isRubMode = !planType || planType.endsWith('_sum');

  if (week.editable) {
    const isEditable = week.editMode === 'byWeeks' ? isDetailedByWeeks : !isDetailedByWeeks;

    if (isEditable) {
      return (
        <EditableCell
          cell={ctx.cell}
          fieldName={week.fieldName}
          formatValue={(val) =>
            val == null
              ? '—'
              : isRubMode
                ? formatCurrencyRubNullable(val)
                : formatNumberNullable(val)
          }
          parseValue={isRubMode ? parseRubValue : parseNumberValue}
          maxValue={PLAN_MONTH_INPUT_LIMITS.revenueRub}
        />
      );
    }
  }

  if (week.formatType === CELL_FORMAT.PERCENT) {
    const raw = ctx.row.original.ordersDynamicsPrevMonth;
    const formattedValue = formatValueOrDash(raw, (v) => formatSignedFractionPercentDelta(v, 1));

    return (
      <div className={clsx(STYLES.cell, isDynamics && getDynamicsBackgroundClassName(value ?? 0))}>
        {formattedValue}
      </div>
    );
  }

  const formattedValue =
    value == null
      ? '—'
      : isRubMode
        ? formatCurrencyRubNullable(value)
        : formatNumberNullable(value);

  return (
    <div className={clsx(STYLES.cell, isDynamics && getDynamicsBackgroundClassName(value ?? 0))}>
      {formattedValue}
    </div>
  );
};

const getWeekTdClassName = (week: WeekColumnConfig, isDynamics: boolean) => {
  if (isDynamics) return STYLES.tdBase;

  if (!week.editable) {
    return clsx(STYLES.tdBase, 'bg-gray-100');
  }

  return (row: MonthlyPlanningRow) => {
    const isEditable = week.editMode === 'byWeeks' ? row.isDetailedByWeeks : !row.isDetailedByWeeks;

    return clsx(STYLES.tdBase, isEditable ? 'bg-white' : 'bg-gray-100');
  };
};

const getWeekMeta = (week: WeekColumnConfig, isDynamics: boolean) => ({
  showSortIcon: false,
  headerCellStretch: true,
  thClassName: clsx(STYLES.thBase, STYLES.thWeekly),
  tdClassName: getWeekTdClassName(week, isDynamics),
  ...(week.editable && { disableCellSelection: true }),
  // parseRubValue — paste из буфера («1 234 ₽» и «1 234» в режиме штук).
  ...(week.editable && {
    parseValue: withMaxValue(parseRubValue, PLAN_MONTH_INPUT_LIMITS.revenueRub),
  }),
  ...(isDynamics && {
    tdStyles: (row: MonthlyPlanningRow) => getDynamicsBgStyleForRow(row),
  }),
  fieldName: week.fieldName,
  headerLabel: WEEK_HEADER_LABELS[week.id],
  getExportValue: (cell: {
    row: { original: MonthlyPlanningRow };
    getValue: () => number | null;
  }) => {
    const row = cell.row.original;

    if (week.formatType === CELL_FORMAT.PERCENT || isDynamics) {
      return formatSignedFractionPercentDelta(row.ordersDynamicsPrevMonth, 1);
    }

    const rawValue = cell.getValue();
    const value = typeof rawValue === 'number' ? rawValue : null;
    const planType = row.planType;
    const isRubMode = !planType || planType.endsWith('_sum');

    return isRubMode
      ? (formatCurrencyRubNullable(value) ?? '')
      : (formatNumberNullable(value) ?? '');
  },
});

const createWeekColumns = (
  week: WeekColumnConfig,
  headerLayout: 'full' | 'totalsOnly' = 'full',
) => {
  const isDynamics = week.id === WEEK_COLUMN_IDS.ORDERS_DYNAMICS;

  return columnHelper.accessor(
    (row: MonthlyPlanningRow) => {
      if (isDynamics) return row.ordersDynamicsPrevMonth ?? null;

      const raw = row[week.fieldName];

      return typeof raw === 'number' ? raw : null;
    },
    {
      id: `week_${week.id}_plan`,
      header: ({ column, table }) => (
        <WeekHeader
          week={week}
          column={column}
          totals={table.options.meta?.totals}
          headerLayout={headerLayout}
        />
      ),
      size: WEEK_CONFIG.columnWidth,
      meta: getWeekMeta(week, isDynamics),
      cell: (ctx) => <WeekCell ctx={ctx} week={week} isDynamics={isDynamics} />,
    },
  );
};

const createWeekPercentColumn = (
  week: WeekColumnConfig,
  weekIdx: number,
  headerLayout: 'full' | 'totalsOnly' = 'full',
) =>
  columnHelper.accessor(
    (row: MonthlyPlanningRow) => {
      const planMonth = row.planMonth;

      if (!planMonth || planMonth <= 0) return null;

      const sum = row[WEEK_PERCENT_FIELDS[weekIdx]];

      return typeof sum === 'number' ? sum / planMonth : null;
    },
    {
      id: `week_${week.id}_percent`,
      header: ({ table }) => (
        <WeekPercentHeader
          weekIdx={weekIdx}
          table={table}
          headerClassName={clsx(STYLES.headerMain, STYLES.headerMainWeekly)}
          subClassName={STYLES.headerSub}
          subReadonlyClassName={STYLES.headerSubWeekly}
          subRowOnly={headerLayout === 'totalsOnly'}
        />
      ),
      size: WEEK_CONFIG.percentColumnWidth,
      enableSorting: false,
      meta: {
        showSortIcon: false,
        headerCellStretch: true,
        thClassName: clsx('!border-b !border-b-gray-300!', 'font-sans! p-0! [&::before]:hidden',),
        // Белый фон когда ячейка редактируется (isDetailedByWeeks), серый — когда заблокирована
        // глобальным чекбоксом. Справа — тёмный разделитель пар недель.
        tdClassName: (row: MonthlyPlanningRow) =>
          clsx(
            STYLES.tdBase,
            row.isDetailedByWeeks ? 'bg-white' : 'bg-gray-100',
            weekSeparatorBorder,
          ),
        disableCellSelection: true,
        fieldName: WEEK_PERCENT_FIELDS[weekIdx],
        headerLabel: `Неделя ${week.id}, % (понедельный)`,
        getExportValue: (cell: { getValue: () => number | null }) =>
          formatFractionPercentNullable(cell.getValue(), 2) ?? '',
      },
      cell: (ctx) => (
        <WeekPercentCell cell={ctx.cell} weekIdx={weekIdx} cellClassName={STYLES.cell} />
      ),
    },
  );

const weeklyPlanCalcSumColumns = WEEKS.map((week) => {
  const isWeeklyPair = week.id >= 1 && week.id <= 5;

  return createWeekColumns(week, isWeeklyPair ? 'totalsOnly' : 'full');
});

const weeklyPlanPercentColumnByWeekId = new Map(
  [1, 2, 3, 4, 5].map((weekId) => {
    const week = WEEKS.find((w) => w.id === weekId)!;

    return [weekId, createWeekPercentColumn(week, weekId - 1, 'totalsOnly')] as const;
  }),
);

const weeklyPlanCalcWeekGroupColumns = [1, 2, 3, 4].map((weekNum) =>
  columnHelper.group({
    id: `weekly_plan_calc_w${weekNum}`,
    header: `Неделя ${weekNum}`,
    meta: {
      thClassName: weeklyPeriodGroupThClassName,
    },
    columns: [
      weeklyPlanCalcSumColumns.find((c) => c.id === `week_${weekNum}_plan`)!,
      weeklyPlanPercentColumnByWeekId.get(weekNum)!,
    ],
  }),
);

const weeklyPlanCalcWeek5GroupColumn = columnHelper.group({
  id: 'weekly_plan_calc_w5',
  header: () => (
    <>
      Неделя 5
      <Week5DaysSuffix />
    </>
  ),
  meta: {
    thClassName: weeklyPeriodGroupThClassName,
  },
  columns: [
    weeklyPlanCalcSumColumns.find((c) => c.id === 'week_5_plan')!,
    weeklyPlanPercentColumnByWeekId.get(5)!,
  ],
});

const weeklyPlanCalcStandaloneColumns: ColumnDef<MonthlyPlanningRow>[] = [
  weeklyPlanCalcSumColumns.find((column) => column.id === 'week_6_plan')!,
  weeklyPlanCalcSumColumns.find((column) => column.id === 'week_7_plan')!,
];

const weeklyPlanCalcGroupColumn = columnHelper.group({
  id: 'weekly_plan_calculation_section',
  header: 'План продаж',
  meta: {
    thClassName: groupThClassName,
  },
  columns: [
    ...weeklyPlanCalcWeekGroupColumns,
    weeklyPlanCalcWeek5GroupColumn,
    ...weeklyPlanCalcStandaloneColumns,
  ],
});

// При свёрнутом баре скрываем только понедельные колонки (Неделя 1–5) — и сумму, и %.
// «План месяц» и «Динамика» всегда видны.
const WEEKLY_PLAN_COLLAPSIBLE_COLUMN_IDS = WEEKS.filter(
  (week) => week.id !== WEEK_COLUMN_IDS.ALL_WEEKS && week.id !== WEEK_COLUMN_IDS.ORDERS_DYNAMICS,
).flatMap((week) => [`week_${week.id}_plan`, `week_${week.id}_percent`]);

export const weeklyPlanCalcBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'weekly_plan_calculation',
  section: {
    id: 'weekly_plan_calculation',
    label: 'План продаж (понедельно)',
    barColor: 'var(--color-weekly-header)',
    defaultExpanded: true,
    barMarginLeft: 0,
    columnIds: WEEKLY_PLAN_COLLAPSIBLE_COLUMN_IDS,
  },
  columns: [weeklyPlanCalcGroupColumn] as ColumnDef<MonthlyPlanningRow>[],
};

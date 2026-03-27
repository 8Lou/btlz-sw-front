'use client';

import type { CellContext, ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '@/app/planning/month/[id]/blocks/types';
import type { MonthlyPlanningRow } from '@/app/planning/month/[id]/model/MonthlyPlanningRow';
import { columnHelper } from '@/app/planning/month/[id]/blocks/utils';
import EditableCell from '@/app/planning/month/[id]/ui/cells/EditableCell';
import {
  formatCurrencyRubNullable,
  formatNumberNullable,
  formatSignedFractionPercentDelta,
  parseNumberValue,
  parseRubValue,
} from '@/utils/format';
import {
  getDynamicsBackgroundClassName,
  getDynamicsBgStyleForRow,
} from '@/app/planning/month/[id]/lib/dynamics-formatting';
import { useTableData } from '@/app/planning/month/[id]/context/TableDataContext';
import { ColumnSumHeader } from '@/app/planning/month/[id]/ui/ColumnSumHeader';
import { CELL_FORMAT, type CellFormat } from '@/app/planning/month/[id]/blocks/constants';
import { useWeek5Days } from '@/app/planning/month/[id]/lib/week-days';
import clsx from 'clsx';

const WEEK_COLUMN_IDS = {
  ALL_WEEKS: 6,
  ORDERS_DYNAMICS: 7,
} as const;

const WEEK_CONFIG = {
  columnWidth: 100,
} as const;

const STYLES = {
  headerMain: clsx(
    'h-15 flex items-center justify-center font-semibold text-sm whitespace-pre-line',
    '!border-b leading-[120%]',
  ),
  headerSub: clsx('h-7.5 flex items-center justify-center font-medium text-sm'),
  cell: clsx('w-full h-full min-h-full flex items-center justify-center'),
  thBase: clsx('!h-22.5 !font-sans !p-0 [&::before]:hidden', 'flex flex-col'),
  tdBase: clsx('!p-0 !text-center !font-sans !text-sm'),
  headerMainWeekly: clsx('!bg-weekly-header !border-gray-20'),
  headerSubWeekly: clsx('!bg-weekly-header !border-gray-60'),
  thWeekly: clsx('!bg-weekly-header'),
} as const;

type EditMode = 'byWeeks' | 'byMonth' | false;

interface WeekColumnConfig {
  id: number;
  name: string;
  fieldName: keyof MonthlyPlanningRow;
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
  [WEEK_COLUMN_IDS.ORDERS_DYNAMICS]: 'Дин. заказов от пред. мес. (понедельный)',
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
    name: 'Неделя 5',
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
    name: 'Дин. заказов от пред. мес.',
    fieldName: 'ordersDynamicsPrevMonth',
    editMode: false,
    formatType: CELL_FORMAT.PERCENT,
    editable: false,
  },
];

const WeekHeader = ({ week }: { week: WeekColumnConfig }) => {
  const { filters } = useTableData();
  const isDynamics = week.id === WEEK_COLUMN_IDS.ORDERS_DYNAMICS;
  const planType = filters?.planType;
  const isRubMode = !planType || planType.endsWith('_sum');
  const format = isDynamics ? 'signedFractionPercentDelta' : isRubMode ? 'currency' : 'number';
  const week5Days = useWeek5Days();

  const headerName = week.id === 5 ? `Неделя 5\n(${week5Days} дн.)` : week.name;

  return (
    <div className="flex flex-col h-full w-full">
      <div className={clsx(STYLES.headerMain, STYLES.headerMainWeekly)}>{headerName}</div>
      <div className={clsx(STYLES.headerSub, STYLES.headerSubWeekly)}>
        <ColumnSumHeader
          accessor={week.fieldName}
          format={format}
          fractionDigits={isDynamics ? 1 : undefined}
          className="w-full"
        />
      </div>
    </div>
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
          value={value}
          nmId={ctx.row.original.nmId}
          fieldName={week.fieldName}
          cellId={ctx.cell.id}
          formatValue={(val) =>
            isRubMode ? formatCurrencyRubNullable(val) : formatNumberNullable(val)
          }
          parseValue={isRubMode ? parseRubValue : parseNumberValue}
        />
      );
    }
  }

  if (week.formatType === CELL_FORMAT.PERCENT) {
    const raw = ctx.row.original.ordersDynamicsPrevMonth;
    const formattedValue = formatSignedFractionPercentDelta(raw, 1);

    return (
      <div className={clsx(STYLES.cell, isDynamics && getDynamicsBackgroundClassName(value ?? 0))}>
        {formattedValue}
      </div>
    );
  }

  const formattedValue = isRubMode ? formatCurrencyRubNullable(value) : formatNumberNullable(value);

  return (
    <div className={clsx(STYLES.cell, isDynamics && getDynamicsBackgroundClassName(value ?? 0))}>
      {formattedValue}
    </div>
  );
};

const getWeekTdClassName = (week: WeekColumnConfig, isDynamics: boolean) => {
  if (isDynamics) return STYLES.tdBase;

  if (!week.editable) {
    return clsx(STYLES.tdBase, 'bg-gray-light');
  }

  return (row: MonthlyPlanningRow) => {
    const isEditable = week.editMode === 'byWeeks' ? row.isDetailedByWeeks : !row.isDetailedByWeeks;
    return clsx(STYLES.tdBase, isEditable ? 'bg-white' : 'bg-gray-light');
  };
};

const getWeekMeta = (week: WeekColumnConfig, isDynamics: boolean) => ({
  thClassName: clsx(STYLES.thBase, STYLES.thWeekly),
  tdClassName: getWeekTdClassName(week, isDynamics),
  ...(week.editable && { disableCellSelection: true }),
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

const createWeekColumns = (week: WeekColumnConfig) => {
  const isDynamics = week.id === WEEK_COLUMN_IDS.ORDERS_DYNAMICS;

  return columnHelper.accessor(
    (row: MonthlyPlanningRow) => {
      if (isDynamics) return row.ordersDynamicsPrevMonth ?? null;
      const raw = row[week.fieldName];
      return typeof raw === 'number' ? raw : null;
    },
    {
      id: `week_${week.id}_plan`,
      header: () => <WeekHeader week={week} />,
      size: WEEK_CONFIG.columnWidth,
      enableSorting: false,
      meta: getWeekMeta(week, isDynamics),
      cell: (ctx) => <WeekCell ctx={ctx} week={week} isDynamics={isDynamics} />,
    },
  );
};

const weeklyPlanCalcBlockColumns = WEEKS.map((week) => createWeekColumns(week));

export const weeklyPlanCalcBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'weekly_plan_calculation',
  section: {
    id: 'weekly_plan_calculation',
    label: 'Понедельный расчёт плана',
    barColor: 'var(--color-weekly-header)',
    defaultExpanded: true,
    barMarginLeft: 0,
    columnIds: WEEKS.map((week) => `week_${week.id}_plan`),
  },
  columns: weeklyPlanCalcBlockColumns as ColumnDef<MonthlyPlanningRow>[],
};

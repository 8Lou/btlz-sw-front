'use client';

import type { CellContext, ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper } from '../utils';
import EditableCell from '../../ui/cells/EditableCell';
import {
  formatCurrencyRub,
  formatNumber,
  formatPercentDynamic,
  parseNumberValue,
} from '@/utils/format';
import {
  getDynamicsBackgroundClassName,
  getDynamicsBgStyleForRow,
  getDynamicsPercentValue,
} from '../../lib/dynamics-formatting';
import { useTableData } from '../../context/TableDataContext';
import { getMonthPlanningWeekDays } from '../../lib/week-days';
import { ColumnSumHeader } from '../../ui/ColumnSumHeader';
import clsx from 'clsx';

const WEEK_COLUMN_IDS = {
  ALL_WEEKS: 6,
  ORDERS_DYNAMICS: 7,
} as const;

const WEEK_CONFIG = {
  columnWidth: 100,
} as const;

const STYLES = {
  headerMain:
    'h-15 flex items-center justify-center font-semibold text-sm !border-b whitespace-pre-line leading-[120%]',
  headerSub: 'h-7.5 flex items-center justify-center !border-b font-medium text-sm',
  cell: 'w-full h-full min-h-full flex items-center justify-center',
  thBase: '!h-22.5 !font-sans !p-0 [&::before]:hidden flex flex-col',
  tdBase: '!p-0 !text-center !font-sans !text-sm',
  headerMainWeekly: '!bg-weekly-header !border-gray-20',
  headerSubWeekly: '!bg-weekly-header !border-gray-60',
  thWeekly: '!bg-weekly-header',
} as const;

type EditMode = 'byWeeks' | 'byMonth' | false;

interface WeekColumnConfig {
  id: number;
  name: string;
  fieldName: keyof MonthlyPlanningRow;
  editMode: EditMode;
  formatType: 'rub' | 'percent';
}
const WEEK_HEADER_LABELS: Record<number, string> = {
  1: 'Неделя 1 (понедельный)',
  2: 'Неделя 2 (понедельный)',
  3: 'Неделя 3 (понедельный)',
  4: 'Неделя 4 (понедельный)',
  5: 'Неделя 5 (4 дня) (понедельный)',
  [WEEK_COLUMN_IDS.ALL_WEEKS]: 'План месяц (понедельный)',
  [WEEK_COLUMN_IDS.ORDERS_DYNAMICS]: 'Дин. заказов от пред. мес. (понедельный)',
};

const WEEKS: WeekColumnConfig[] = [
  { id: 1, name: 'Неделя 1', fieldName: 'planMonthW1', editMode: 'byWeeks', formatType: 'rub' },
  { id: 2, name: 'Неделя 2', fieldName: 'planMonthW2', editMode: 'byWeeks', formatType: 'rub' },
  { id: 3, name: 'Неделя 3', fieldName: 'planMonthW3', editMode: 'byWeeks', formatType: 'rub' },
  { id: 4, name: 'Неделя 4', fieldName: 'planMonthW4', editMode: 'byWeeks', formatType: 'rub' },
  { id: 5, name: 'Неделя 5', fieldName: 'planMonthW5', editMode: 'byWeeks', formatType: 'rub' },
  {
    id: WEEK_COLUMN_IDS.ALL_WEEKS,
    name: 'План месяц',
    fieldName: 'planMonth',
    editMode: false,
    formatType: 'rub',
  },
  {
    id: WEEK_COLUMN_IDS.ORDERS_DYNAMICS,
    name: 'Дин. заказов от пред. мес.',
    fieldName: 'ordersDynamicsPrevMonth',
    editMode: false,
    formatType: 'percent',
  },
];

const parseRubValue = (str: string): number | null => {
  const cleaned = str.replace(/[₽\s]/g, '').trim();
  if (!cleaned) return null;
  const num = Number(cleaned.replace(',', '.'));
  return Number.isNaN(num) ? null : num;
};

const WeekHeader = ({ week }: { week: WeekColumnConfig }) => {
  const { filters } = useTableData();

  const isDynamics = week.id === WEEK_COLUMN_IDS.ORDERS_DYNAMICS;
  const format = isDynamics ? 'percent' : 'currency';

  if (week.id === 5) {
    // месяц берём из фильтров; если его нет — используем текущий календарный месяц
    const month = filters?.month ?? new Date().getMonth() + 1;
    // год всегда берём текущий, так как план помесячный в рамках текущего года
    const year = new Date().getFullYear();
    // массив количества дней по неделям для выбранного месяца
    const weekDays = getMonthPlanningWeekDays(year, month);
    // индекс 4 — это пятая неделя (нумерация с нуля); если её нет — считаем 7 дней по умолчанию
    const days = weekDays[4] ?? 7;

    return (
      <div className="flex flex-col h-full w-full">
        <div
          className={`${STYLES.headerMain} ${STYLES.headerMainWeekly}`}
        >{`Неделя 5\n(${days} дн.)`}</div>
        <div className={`${STYLES.headerSub} ${STYLES.headerSubWeekly}`}>
          <ColumnSumHeader accessor={week.fieldName} format={format} className="w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full">
      <div className={`${STYLES.headerMain} ${STYLES.headerMainWeekly}`}>{week.name}</div>
      <div className={`${STYLES.headerSub} ${STYLES.headerSubWeekly}`}>
        <ColumnSumHeader accessor={week.fieldName} format={format} className="w-full" />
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

  if (week.editMode !== false) {
    const isEditable = week.editMode === 'byWeeks' ? isDetailedByWeeks : !isDetailedByWeeks;

    if (isEditable) {
      return (
        <EditableCell
          value={value}
          nmId={ctx.row.original.nmId}
          fieldName={week.fieldName}
          cellId={ctx.cell.id}
          formatValue={(val) => (isRubMode ? formatCurrencyRub(val) : formatNumber(val))}
          parseValue={isRubMode ? parseRubValue : parseNumberValue}
        />
      );
    }
  }

  if (week.formatType === 'percent') {
    const formattedValue = formatPercentDynamic(getDynamicsPercentValue(ctx.row.original), 1);

    return (
      <div className={clsx(STYLES.cell, isDynamics && getDynamicsBackgroundClassName(value ?? 0))}>
        {formattedValue}
      </div>
    );
  }

  const formattedValue = isRubMode ? formatCurrencyRub(value) : formatNumber(value);

  return (
    <div className={clsx(STYLES.cell, isDynamics && getDynamicsBackgroundClassName(value ?? 0))}>
      {formattedValue}
    </div>
  );
};

const getWeekTdClassName = (week: WeekColumnConfig, isDynamics: boolean) => {
  if (isDynamics) return STYLES.tdBase;

  if (week.editMode === false) {
    return clsx(STYLES.tdBase, 'bg-gray-light');
  }

  return (row: MonthlyPlanningRow) => {
    const isEditable = week.editMode === 'byWeeks' ? row.isDetailedByWeeks : !row.isDetailedByWeeks;
    return clsx(STYLES.tdBase, isEditable ? 'bg-white' : 'bg-gray-light');
  };
};

const getWeekMeta = (week: WeekColumnConfig, isDynamics: boolean) => ({
  thClassName: `${STYLES.thBase} ${STYLES.thWeekly}`,
  tdClassName: getWeekTdClassName(week, isDynamics),
  ...(isDynamics && {
    tdStyles: (row: MonthlyPlanningRow) => getDynamicsBgStyleForRow(row),
  }),
  fieldName: week.fieldName,
  headerLabel: WEEK_HEADER_LABELS[week.id],
});

const createWeekColumns = (week: WeekColumnConfig) => {
  const isDynamics = week.id === WEEK_COLUMN_IDS.ORDERS_DYNAMICS;

  return columnHelper.accessor(
    (row: MonthlyPlanningRow) => {
      if (isDynamics) return getDynamicsPercentValue(row);
      return (row[week.fieldName] as number | null | undefined) ?? null;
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

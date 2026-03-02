import type { ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper } from '../utils';
import EditableCell from '../../ui/cells/EditableCell';
import { formatCurrencyRub, formatPercentDynamic } from '@/utils/format';
import {
  getDynamicsBackgroundClassName,
  getDynamicsBgStyleForRow,
  getDynamicsPercentValue,
} from '../../lib/dynamics-formatting';

const WEEK_COLUMN_IDS = {
  ALL_WEEKS: 6,
  ORDERS_DYNAMICS: 7,
} as const;

const WEEK_CONFIG = {
  columnWidth: 100,
  headerHeight: 60,
  subHeaderHeight: 30,
} as const;

const STYLES = {
  headerMain: 'h-15 flex items-center justify-center font-semibold text-sm !border-b whitespace-pre-line leading-[120%]',
  headerSub: 'h-7.5 flex items-center justify-center !border-b font-medium text-sm',
  cell: 'w-full h-full min-h-full flex items-center justify-center',
  thBase: '!h-22.5 !font-sans !p-0 [&::before]:hidden flex flex-col',
  tdBase: '!p-0 !text-center !font-sans !text-sm',
} as const;

interface WeekColumnConfig {
  id: number;
  name: string;
  fieldName: keyof MonthlyPlanningRow;
  editable: boolean;
  formatType?: 'rub' | 'percent';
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
  { id: 1, name: 'Неделя 1', fieldName: 'plan_month_w1', editable: true, formatType: 'rub' },
  { id: 2, name: 'Неделя 2', fieldName: 'plan_month_w2', editable: true, formatType: 'rub' },
  { id: 3, name: 'Неделя 3', fieldName: 'plan_month_w3', editable: true, formatType: 'rub' },
  { id: 4, name: 'Неделя 4', fieldName: 'plan_month_w4', editable: true, formatType: 'rub' },
  { id: 5, name: 'Неделя 5 \n(4 дня)', fieldName: 'plan_month_w5', editable: true, formatType: 'rub' },
  { id: WEEK_COLUMN_IDS.ALL_WEEKS, name: 'План месяц', fieldName: 'plan_month', editable: false, formatType: 'rub' },
  { id: WEEK_COLUMN_IDS.ORDERS_DYNAMICS, name: 'Дин. заказов от пред. мес.', fieldName: 'orders_sum_dynamics_percent', editable: false, formatType: 'percent' },
] as const;

const getCellBgColor = (weekId: number, value: number | null): string => {
  if (weekId === WEEK_COLUMN_IDS.ALL_WEEKS) {
    return 'bg-gray-light';
  }
  if (weekId === WEEK_COLUMN_IDS.ORDERS_DYNAMICS) {
    return getDynamicsBackgroundClassName(value ?? 0);
  }
  return 'bg-white';
};

const parseRubValue = (str: string): number | null => {
  const cleaned = str.replace(/[₽\s]/g, '').trim();
  if (!cleaned) return null;
  const normalized = cleaned.replace(',', '.');
  const num = Number(normalized);
  return Number.isNaN(num) ? null : num;
};

//TODO remove when will connect api
const getStableRandomValue = (nmId: number, fieldName: string, weekId?: number): number => {
  const seed = nmId * 1000 + fieldName.charCodeAt(0) * 100 + fieldName.length;
  const random = Math.sin(seed) * 100;

  if (weekId === WEEK_COLUMN_IDS.ORDERS_DYNAMICS) {
    const min = -50;
    const max = 99;
    const value = (random - Math.floor(random)) * (max - min) + min;
    return Math.round(value * 10) / 10;
  }

  const min = 1000;
  const max = 100000;
  return Math.floor((random - Math.floor(random)) * (max - min + 1)) + min;
};

const createWeekColumns = (week: WeekColumnConfig) => {
  const headerBgClass = '!bg-weekly-header';
  const headerMainClass = `${headerBgClass} ${STYLES.headerMain} !border-gray-20`;
  const headerSubClass = `${headerBgClass} ${STYLES.headerSub} !border-gray-60`;
  const thClassName = `${STYLES.thBase} ${headerBgClass}`;

  return columnHelper.accessor(
    (row: MonthlyPlanningRow) => {
      if (week.id === WEEK_COLUMN_IDS.ORDERS_DYNAMICS) {
        return getDynamicsPercentValue(row);
      }
      const realValue = row[week.fieldName] as number | null | undefined;
      if (realValue !== null && realValue !== undefined && Number.isFinite(realValue)) {
        return realValue;
      }
      // TODO remove when will connect api
      const seedId =
        typeof (row as { nm_id?: number }).nm_id === 'number' ? (row as { nm_id: number }).nm_id : 0;
      return getStableRandomValue(seedId, week.fieldName, week.id);
    },
    {
      id: `week_${week.id}_plan`,
      header: () => (
        <div className="flex flex-col h-full w-full">
          <div className={headerMainClass}>
            {week.name}
          </div>
          <div className={headerSubClass}>
            План
          </div>
        </div>
      ),
      size: WEEK_CONFIG.columnWidth,
      enableSorting: false,
      meta: {
        thClassName,
        tdClassName: week.id === WEEK_COLUMN_IDS.ORDERS_DYNAMICS
          ? STYLES.tdBase
          : `${getCellBgColor(week.id, null)} ${STYLES.tdBase}`,
        ...(week.id === WEEK_COLUMN_IDS.ORDERS_DYNAMICS && {
          tdStyles: (row: MonthlyPlanningRow) => getDynamicsBgStyleForRow(row),
        }),
        fieldName: week.fieldName,
        headerLabel: WEEK_HEADER_LABELS[week.id],
      },
      cell: (ctx) => {
        const value = ctx.getValue() as number | null;

        if (week.editable) {
          return (
            <EditableCell
              value={value}
              nmId={ctx.row.original.nm_id}
              fieldName={week.fieldName}
              cellId={ctx.cell.id}
              formatValue={formatCurrencyRub}
              parseValue={parseRubValue}
            />
          );
        }

        const displayValue =
          week.formatType === 'percent'
            ? getDynamicsPercentValue(ctx.row.original)
            : (value as number);
        const formattedValue =
          week.formatType === 'percent'
            ? formatPercentDynamic(displayValue, 1)
            : formatCurrencyRub(value);

        return (
          <div className={STYLES.cell}>
            {formattedValue}
          </div>
        );
      },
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

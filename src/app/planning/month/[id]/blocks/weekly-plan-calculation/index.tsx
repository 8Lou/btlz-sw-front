import type { ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper } from '../utils';
import EditableCell from '../../ui/cells/EditableCell';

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
  headerMain: 'h-[60px] flex items-center justify-center font-semibold text-[14px] !border-b whitespace-pre-line leading-[120%]',
  headerSub: 'h-[30px] flex items-center justify-center !border-b font-medium text-sm',
  cell: 'w-full h-full flex items-center justify-center',
  thBase: '!h-[90px] !font-sans !p-0 [&::before]:hidden flex flex-col',
  tdBase: '!p-0 !text-center !font-sans !text-sm',
} as const;

interface WeekColumnConfig {
  id: number;
  name: string;
  fieldName: keyof MonthlyPlanningRow;
  editable: boolean;
  formatType?: 'rub' | 'percent';
}

const WEEKS: WeekColumnConfig[] = [
  { id: 1, name: 'Неделя 1', fieldName: 'plan_month_w1', editable: true, formatType: 'rub' },
  { id: 2, name: 'Неделя 2', fieldName: 'plan_month_w2', editable: true, formatType: 'rub' },
  { id: 3, name: 'Неделя 3', fieldName: 'plan_month_w3', editable: true, formatType: 'rub' },
  { id: 4, name: 'Неделя 4', fieldName: 'plan_month_w4', editable: true, formatType: 'rub' },
  { id: 5, name: 'Неделя 5 \n(4 дня)', fieldName: 'plan_month_w5', editable: true, formatType: 'rub' },
  { id: WEEK_COLUMN_IDS.ALL_WEEKS, name: 'Все 5 \nНедель', fieldName: 'plan_month', editable: false, formatType: 'rub' },
  { id: WEEK_COLUMN_IDS.ORDERS_DYNAMICS, name: 'Дин. заказов от пред. мес.', fieldName: 'orders_sum', editable: false, formatType: 'percent' },
] as const;

const getCellBgColor = (weekId: number, value: number | null): string => {
  if (weekId === WEEK_COLUMN_IDS.ALL_WEEKS) {
    return 'bg-gray-light';
  }
  if (weekId === WEEK_COLUMN_IDS.ORDERS_DYNAMICS) {
    if (value === null) return 'bg-gray-light';
    if (value > 0) return 'bg-weekly-positive-alpha';
    if (value < 0) return 'bg-weekly-negative-alpha';
    return 'bg-gray-light';
  }
  return 'bg-white';
};

const formatRubValue = (val: number | null): string => {
  if (val === null) return '';
  if (val === 0) return '0 ₽';
  return `${val.toLocaleString('ru-RU')} ₽`;
};

const formatPercentValue = (val: number | null): string => {
  if (val === null) return '';
  if (val === 0) return '0%';
  const sign = val > 0 ? '+' : '';
  return `${sign}${val.toLocaleString('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
};

const parseRubValue = (str: string): number | null => {
  const cleaned = str.replace(/[₽\s]/g, '').trim();
  if (cleaned === '') return null;
  const normalized = cleaned.replace(',', '.');
  const num = Number(normalized);
  return isNaN(num) ? null : num;
};

//TODO remove when will connect api
const getStableRandomValue = (nmId: number, fieldName: string, weekId?: number): number => {
  const seed = nmId * 1000 + fieldName.charCodeAt(0) * 100 + fieldName.length;
  const random = Math.sin(seed) * 10000;
  
  if (weekId === WEEK_COLUMN_IDS.ORDERS_DYNAMICS) {
    const min = -50;
    const max = 50;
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
      const realValue = row[week.fieldName] as number | null | undefined;
      if (realValue !== null && realValue !== undefined) {
        return realValue;
      }
      // TODO remove when will connect api
      return getStableRandomValue(row.nm_id, week.fieldName, week.id);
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
      },
      cell: (ctx) => {
        const value = ctx.getValue() as number | null;

        if (week.editable) {
          return (
            <EditableCell
              value={value}
              nmId={ctx.row.original.nm_id}
              fieldName={week.fieldName}
              formatValue={formatRubValue}
              parseValue={parseRubValue}
            />
          );
        }

        const cellBgClass = getCellBgColor(week.id, value);
        const formattedValue = week.formatType === 'percent'
          ? formatPercentValue(value)
          : formatRubValue(value);

        return (
          <div className={`${cellBgClass} ${STYLES.cell}`}>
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
    barColor: '#FFEDFF',
    defaultExpanded: true,
    barMarginLeft: 0,
    columnIds: WEEKS.map((week) => `week_${week.id}_plan`),
  },
  columns: weeklyPlanCalcBlockColumns as ColumnDef<MonthlyPlanningRow>[],
};

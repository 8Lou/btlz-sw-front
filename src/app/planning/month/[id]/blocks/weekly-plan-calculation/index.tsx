import type { ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper } from '../utils';
import EditableCell from '../../ui/cells/EditableCell';

const WEEK_CONFIG = {
  columnWidth: 100,
  headerHeight: 60,
  subHeaderHeight: 30,
  bgColor: 'bg-[#FFEDFF]',
};

const WEEKS: {
  id: number;
  name: string;
  fieldName: keyof MonthlyPlanningRow;
  editable: boolean;
}[] = [
  { id: 1, name: 'Неделя 1', fieldName: 'plan_month_w1', editable: true },
  { id: 2, name: 'Неделя 2', fieldName: 'plan_month_w2', editable: true },
  { id: 3, name: 'Неделя 3', fieldName: 'plan_month_w3', editable: true },
  { id: 4, name: 'Неделя 4', fieldName: 'plan_month_w4', editable: true },
  { id: 5, name: 'Неделя 5 \n(4 дня)', fieldName: 'plan_month_w5', editable: true },
  { id: 6, name: 'Все 5 \nНедель', fieldName: 'plan_month', editable: false },
  { id: 7, name: 'Дин. заказов от пред. мес.', fieldName: 'orders_sum', editable: false },
];

const getCellBgColor = (weekId: number, value: number | null) => {
  if (weekId === 7 && value !== null) {
    return value > 0 ? 'bg-[#17C65333]' : value < 0 ? 'bg-[#F8285A33]' : 'bg-[#F1F1F4]';
  }
  return weekId === 6 || weekId === 7 ? 'bg-[#F1F1F4]' : 'bg-white';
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
  const num = Number(cleaned.replace(/\s/g, ''));
  return isNaN(num) ? null : num;
};

// TODO remove when will connect api
const getStableRandomValue = (nmId: number, fieldName: string, weekId?: number): number => {
  const seed = nmId * 1000 + fieldName.charCodeAt(0) * 100 + fieldName.length;
  const random = Math.sin(seed) * 10000;
  
  if (weekId === 7) {
    const min = -50;
    const max = 50;
    const value = (random - Math.floor(random)) * (max - min) + min;
    return Math.round(value * 10) / 10; // Округляем до 1 знака после запятой
  }
  
  const min = 1000;
  const max = 100000;
  return Math.floor((random - Math.floor(random)) * (max - min + 1)) + min;
};

const createWeekColumns = (week: (typeof WEEKS)[number]) => {
  return columnHelper.accessor(
    (row: MonthlyPlanningRow) => {
      // TODO remove when will connect api
      return getStableRandomValue(row.nm_id, week.fieldName, week.id);
    },
    {
      id: `week_${week.id}_plan`,
      header: () => (
        <div className="flex flex-col h-full w-full">
          <div className={`bg-[#FFEDFF] h-[60px] flex items-center justify-center font-semibold text-[14px] !border-b !border-[#DBDFE9] whitespace-pre-line leading-[120%]`}>
            {week.name}
          </div>
          <div className={`bg-[#FFEDFF] h-[30px] flex items-center justify-center !border-b !border-[#78829D] font-medium text-sm`}>
            План
          </div>
        </div>
      ),
      size: WEEK_CONFIG.columnWidth,
      enableSorting: false,
      meta: {
        thClassName: `!h-[90px] bg-[#FFEDFF] !font-sans !p-0 [&::before]:hidden flex flex-col`,
        tdClassName: week.id === 7 
          ? '!p-0 !text-center !font-sans !text-sm' 
          : `${getCellBgColor(week.id, null)} !p-0 !text-center !font-sans !text-sm`,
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

        if (week.id === 7) {
          const cellBgClass = getCellBgColor(week.id, value);
          return <div className={`${cellBgClass} w-full h-full flex items-center justify-center`}>{formatPercentValue(value)}</div>;
        }

        return <div className="w-full h-full flex items-center justify-center">{formatRubValue(value)}</div>;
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

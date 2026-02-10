import type { ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper } from '../utils';

const WEEK_CONFIG = {
  columnWidth: 100,
  headerHeight: 60,
  subHeaderHeight: 30,
  bgColor: 'bg-[#FFEDFF]',
};

const WEEKS = [
  { id: 1, name: 'Неделя 1' },
  { id: 2, name: 'Неделя 2' },
  { id: 3, name: 'Неделя 3' },
  { id: 4, name: 'Неделя 4' },
  { id: 5, name: 'Неделя 5 \n(4 дня)' },
  { id: 6, name: 'Все 5 \nНедель' },
  { id: 7, name: 'Дин. заказов от пред. мес.' },
];

const weekHeaderClassName = `!h-[90px] ${WEEK_CONFIG.bgColor} !font-sans !p-0 [&::before]:hidden flex flex-col`;
const weekMainHeaderClassName = 'bg-[#FFEDFF] h-[60px] flex items-center justify-center font-semibold text-[14px] !border-b !border-[#DBDFE9] whitespace-pre-line leading-[120%]';
const weekSubHeaderClassName = 'bg-[#FFEDFF] h-[30px] flex items-center justify-center !border-b !border-[#78829D] font-medium text-sm ';
const cellClassName = 'bg-[#FFEDFF] !p-2 !text-center !font-sans !text-sm';

const createWeekColumns = (weekNumber: number, weekName: string) => {
  return columnHelper.accessor(
    () => Math.floor(Math.random() * 100),
    {
      id: `week_${weekNumber}_plan`,
      header: () => (
        <div className="flex flex-col h-full w-full">
          <div className={weekMainHeaderClassName}>
            {weekName}
          </div>
          <div className={weekSubHeaderClassName}>
            0
          </div>
        </div>
      ),
      size: WEEK_CONFIG.columnWidth,
      enableSorting: false,
      meta: {
        thClassName: weekHeaderClassName,
        tdClassName: cellClassName,
      },
      cell: (ctx) => {
        const value = ctx.getValue();
        return <div>{value}</div>;
      },
    },
  );
};

const weeklyPlanCalcBlockColumns = WEEKS.map(week => 
  createWeekColumns(week.id, week.name)
);

export const weeklyPlanCalcBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'weekly_plan_calculation',
  section: {
    id: 'weekly_plan_calculation',
    label: 'Понедельный расчёт плана',
    barColor: '#FFEDFF',
    defaultExpanded: true,
    barMarginLeft: 0,
    columnIds: WEEKS.map(week => `week_${week.id}_plan`),
  },
  columns: weeklyPlanCalcBlockColumns as ColumnDef<MonthlyPlanningRow>[],
};

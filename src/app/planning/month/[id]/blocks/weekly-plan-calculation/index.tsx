import type { ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper } from '../utils';

// Настройка стилей для шапок недель
const weekHeaderStyles = {
  backgroundColor: '#E8F5E9', // Цвет фона шапки (можно менять)
  height: '60px', // Высота шапки (можно менять)
  fontSize: '14px', // Размер шрифта (можно менять)
  width: 100, // Ширина колонки (можно менять)
};

const weekHeaderClassName = `!h-[${weekHeaderStyles.height}] !bg-[${weekHeaderStyles.backgroundColor}] !font-sans !font-semibold !text-[${weekHeaderStyles.fontSize}] !leading-[120%] !text-center !p-2 [&::before]:hidden`;
const subHeaderClassName = `!bg-[${weekHeaderStyles.backgroundColor}] !font-sans !font-medium !text-sm !leading-[120%] !text-center !p-1 border-t border-[#DBDFE9]`;
const cellClassName = 'bg-white !p-2 !text-center !font-sans !text-sm';

// Функция для создания колонок для одной недели
const createWeekColumns = (weekNumber: number) => {
  return columnHelper.group({
    id: `week_${weekNumber}`,
    header: `Неделя ${weekNumber}`,
    meta: {
      thClassName: weekHeaderClassName,
    },
    columns: [
      // Колонка План
      columnHelper.accessor(
        () => Math.floor(Math.random() * 100), // Мок данных
        {
          id: `week_${weekNumber}_plan`,
          header: 'План',
          size: weekHeaderStyles.width,
          enableSorting: false,
          meta: {
            thClassName: subHeaderClassName,
            tdClassName: cellClassName,
          },
          cell: (ctx) => {
            const value = ctx.getValue();
            return <div>{value}</div>;
          },
        },
      ),
    ],
  });
};

// Создаём колонки для 5 недель
const weeklyPlanCalcBlockColumns = [
  createWeekColumns(1),
  createWeekColumns(2),
  createWeekColumns(3),
  createWeekColumns(4),
  createWeekColumns(5),
];

export const weeklyPlanCalcBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'weekly_plan_calculation',
  section: {
    id: 'weekly_plan_calculation',
    label: 'Понедельный расчёт плана',
    barColor: '#E8F5E9',
    defaultExpanded: true,
    barMarginLeft: 0,
    columnIds: [
      'week_1_plan',
      'week_2_plan',
      'week_3_plan',
      'week_4_plan',
      'week_5_plan',
    ],
  },
  columns: weeklyPlanCalcBlockColumns as ColumnDef<MonthlyPlanningRow>[],
};

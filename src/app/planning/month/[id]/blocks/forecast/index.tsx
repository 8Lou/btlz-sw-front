import type { ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper, WIDTHS } from '../../columns/utils';

const commonThClassName =
  '!bg-[#EFEDF6] font-medium border-b border-[#78829D] leading-[120%]';

// Обычный столбец без section
const forecastBlockColumns = [
  columnHelper.accessor('forecast_plan_month', {
      id: 'forecast_plan_month',
      header: 'Обычный столбец без section',
      size: WIDTHS.MD,
      cell: ({ getValue }) => (
        <span className="text-right block w-full">
          {getValue() != null ? Number(getValue()).toLocaleString('ru-RU') : '—'}
        </span>
  ),
  meta: {
      thClassName: commonThClassName,
      tdClassName: 'bg-white text-right',
    },
  })
];

export const forecastBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'forecast',
  columns: forecastBlockColumns as ColumnDef<MonthlyPlanningRow>[],
};

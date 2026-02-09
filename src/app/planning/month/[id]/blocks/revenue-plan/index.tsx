import type { ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper, WIDTHS } from '../../columns/utils';

const commonThClassName = '!bg-[#EFEDF6] font-medium border-b border-[#78829D] leading-[120%]';

const revenuePlanBlockColumns = [
  columnHelper.accessor('plan_month', {
    id: 'revenue_plan_sum',
    header: 'Столбец выручки',
    size: WIDTHS.MD,
    cell: ({ getValue }) => (
      <span className="text-right block w-full">
        {getValue()?.toLocaleString('ru-RU') ?? '—'}
      </span>
    ),
    meta: {
      thClassName: commonThClassName,
      tdClassName: 'bg-white text-right',
    },
  }),
];

export const revenuePlanBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'revenue_plan',
  section: {
    id: 'revenue_plan',
    label: 'План выручки',
    barColor: '#F5F0E8',
    defaultExpanded: true,
    barMarginLeft: 12,
    columnIds: [
      'revenue_plan_sum',
      'revenue_orders_sum',
      'revenue_orders_count',
      'revenue_buyouts_sum',
      'revenue_buyouts_count',
    ],
  },
  columns: revenuePlanBlockColumns as ColumnDef<MonthlyPlanningRow>[],
};

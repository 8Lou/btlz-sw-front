import type { ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper } from '../utils';
import { formatCurrencyRub, formatPercentDynamic } from '@/utils/format';
import {
  getDynamicsBgStyleForRow,
  getDynamicsPercentValue,
} from '../../lib/dynamics-formatting';

const STYLES = {
  headerMain:
    'h-15 flex items-center justify-center font-semibold text-sm !border-b whitespace-pre-line !leading-[120%]',
  headerSub:
    'h-7.5 flex items-center justify-center !border-b font-medium text-sm',
  cell: 'w-full h-full flex items-center justify-center',
  thBase:
    '!h-22.5 !font-sans !p-0 [&::before]:hidden flex flex-col border-r border-r-gray-600',
  tdBase:
    '!p-0 !text-center !font-sans !text-sm border-r border-r-gray-600',
} as const;

const ORDERS_SUM_DYNAMICS_PERCENT_FIELD: keyof MonthlyPlanningRow =
  'orders_sum_dynamics_percent';

interface WeekColumnConfig {
  id: number;
  name: string;
  sumFieldName: keyof MonthlyPlanningRow;
  countFieldName: keyof MonthlyPlanningRow | null;
}

const ORDERS_DYNAMICS_COLUMN: WeekColumnConfig = {
  id: 6,
  name: 'Дин. ДРР \nот пред.',
  sumFieldName: ORDERS_SUM_DYNAMICS_PERCENT_FIELD,
  countFieldName: null,
};

const createWeekColumn = (
  week: WeekColumnConfig,
): ColumnDef<MonthlyPlanningRow> => {
  const headerBgClass = '!bg-lavender';
  const headerMainClass = `${headerBgClass} ${STYLES.headerMain} !border-gray-20`;
  const headerSubClass = `${headerBgClass} ${STYLES.headerSub} !border-gray-60`;
  const thClassName = `${STYLES.thBase} ${headerBgClass}`;
  const isSingleColumn = week.countFieldName == null;

  return columnHelper.accessor(
    (row: MonthlyPlanningRow) => row,
    {
      id: `plan_by_week_w${week.id}`,
      header: () => (
        <div className="flex flex-col h-full w-full">
          <div className={headerMainClass}>{week.name}</div>
          <div className={headerSubClass}>
            <div className="flex w-full h-full">
              {isSingleColumn ? (
                <div className="flex-1 flex items-center justify-center">0</div>
              ) : (
                <>
                  <div className="w-25 flex items-center justify-center border-r border-gray-20">
                    0 ₽
                  </div>
                  <div className="w-20 flex items-center justify-center">
                    0 %
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      ),
      size: isSingleColumn ? 80 : 180,
      enableSorting: false,
      meta: {
        thClassName,
        tdClassName: STYLES.tdBase,
        headerLabel: week.name.replace(/\s+/g, ' ').trim(),
        ...(week.sumFieldName === ORDERS_SUM_DYNAMICS_PERCENT_FIELD && {
          tdStyles: (row: MonthlyPlanningRow) => getDynamicsBgStyleForRow(row),
        }),
      },
      cell: (ctx) => {
        const row = ctx.row.original;
        const sum = row[week.sumFieldName] as number | null | undefined;

        if (isSingleColumn) {
          if (week.sumFieldName === ORDERS_SUM_DYNAMICS_PERCENT_FIELD) {
            const percentValue = getDynamicsPercentValue(row);
            return (
              <div className="flex h-full min-h-full w-full items-center justify-center">
                {formatPercentDynamic(percentValue, 1)}
              </div>
            );
          }
          return (
            <div className="flex h-full items-center justify-center">
              {formatCurrencyRub(sum)}
            </div>
          );
        }

        const count = row[week.countFieldName!] as number | null | undefined;
        return (
          <div className="flex h-full">
            <div className="w-25 flex items-center justify-center border-r border-gray-20">
              {formatCurrencyRub(sum)}
            </div>
            <div className="w-20 flex items-center justify-center">
              {count ?? 0}
            </div>
          </div>
        );
      },
    },
  ) as ColumnDef<MonthlyPlanningRow>;
};

export const planByWeekDrrBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'plan_by_week_drr',
  columns: [createWeekColumn(ORDERS_DYNAMICS_COLUMN)] as ColumnDef<MonthlyPlanningRow>[],
};



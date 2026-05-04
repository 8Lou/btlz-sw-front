import type { ColumnDef } from '@tanstack/react-table';
import clsx from 'clsx';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper, getColumnSortIconState, SORT_ICON_COLUMN_WIDTH } from '../utils';
import {
  formatCurrencyRubNullable,
  formatFractionPercentNullable,
  formatValueOrDash,
} from '@/utils/format';
import { getDynamicsBgStyleForRow } from '../../lib/dynamics-formatting';
import SortIcon from '@/shared/ui/table/SortIcon';

const STYLES = {
  headerMain: clsx(
    'h-19! flex items-center justify-center font-semibold text-sm whitespace-pre-line',
    '!border-b !leading-[120%]',
  ),
  headerSub: clsx('h-8! flex items-center justify-center font-medium text-sm'),
  cell: clsx('w-full h-full flex items-center justify-center'),
  thBase: clsx(' !font-sans !p-0 [&::before]:hidden flex flex-col', 'border-r border-r-gray-600'),
  tdBase: clsx('!p-0 !text-center !font-sans !text-sm', 'border-r border-r-gray-600'),
} as const;

interface WeekColumnConfig {
  id: number;
  name: string;
  sumFieldName: keyof MonthlyPlanningRow;
}

const ORDERS_DYNAMICS_COLUMN: WeekColumnConfig = {
  id: 6,
  name: 'Дин. ДРР \nот пред.',
  sumFieldName: 'drrPrevMonth',
};

const getWeekExportValue = (row: MonthlyPlanningRow, week: WeekColumnConfig): string => {
  const isDynamicsField = week.sumFieldName === 'drrPrevMonth';
  const sum = isDynamicsField ? null : (row[week.sumFieldName] as number | null | undefined);

  if (isDynamicsField) {
    const percentValue = row.drrPrevMonth;
    return formatValueOrDash(percentValue, (value) =>
      formatFractionPercentNullable(Math.abs(value), 0),
    ) as string;
  }
  return formatValueOrDash(sum, (value) => formatCurrencyRubNullable(value)) as string;
};

const createWeekColumn = (week: WeekColumnConfig): ColumnDef<MonthlyPlanningRow> => {
  const headerBgClass = '!bg-lavender';
  const headerMainClass = clsx(headerBgClass, STYLES.headerMain, '!border-gray-300');
  const headerSubClass = clsx(headerBgClass, STYLES.headerSub, '!border-gray-600');
  const thClassName = clsx(STYLES.thBase, headerBgClass);

  return columnHelper.accessor(
    (row: MonthlyPlanningRow) => {
      const sum = row[week.sumFieldName];
      return typeof sum === 'number' ? sum : null;
    },
    {
      id: `plan_by_week_w${week.id}`,
      header: ({ column }) => {
        const sortState = getColumnSortIconState(column);
        const canSort = column.getCanSort();
        return (
          <div className="flex flex-col h-full w-full">
            <div className={headerMainClass}>{week.name}</div>
            <div className={headerSubClass}>
              <div className="flex w-full h-full">
                <div className="flex w-full flex-row items-center">
                  <div className="min-h-0 min-w-0 flex-1" aria-hidden />
                  <div className="flex min-h-0 min-w-0 shrink items-center justify-center">0</div>
                  <div className="flex min-h-0 min-w-0 flex-1 items-center justify-end pr-0.5">
                    {canSort ? <SortIcon width={14} height={14} sortState={sortState} /> : null}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      },
      size: 80 + SORT_ICON_COLUMN_WIDTH,
      meta: {
        showSortIcon: false,
        thClassName,
        tdClassName: STYLES.tdBase,
        getExportValue: (cell) => getWeekExportValue(cell.row.original, week),
        headerLabel: week.name.replace(/\s+/g, ' ').trim(),
        ...(week.sumFieldName === 'drrPrevMonth' && {
          tdStyles: (row: MonthlyPlanningRow) => getDynamicsBgStyleForRow(row),
        }),
      },
      cell: (ctx) => {
        const row = ctx.row.original;
        const isDynamicsField = week.sumFieldName === 'drrPrevMonth';
        const sum = isDynamicsField ? null : (row[week.sumFieldName] as number | null | undefined);

        if (isDynamicsField) {
          const percentValue = row.drrPrevMonth;
          return (
            <div className="flex h-full min-h-full w-full items-center justify-center">
              {formatValueOrDash(percentValue, (value) =>
                formatFractionPercentNullable(Math.abs(value), 0),
              )}
            </div>
          );
        }
        return (
          <div className="flex h-full items-center justify-center">
            {formatValueOrDash(sum, (value) => formatCurrencyRubNullable(value))}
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

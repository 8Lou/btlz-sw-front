import type { ColumnDef } from '@tanstack/react-table';
import clsx from 'clsx';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper } from '../utils';
import { formatCurrencyRubNullable, formatFractionPercentNullable } from '@/utils/format';
import { getDynamicsBgStyleForRow } from '../../lib/dynamics-formatting';

const STYLES = {
  headerMain: clsx(
    'h-15 flex items-center justify-center font-semibold text-sm whitespace-pre-line',
    '!border-b !leading-[120%]',
  ),
  headerSub: clsx('h-7.5 flex items-center justify-center font-medium text-sm'),
  cell: clsx('w-full h-full flex items-center justify-center'),
  thBase: clsx(
    '!h-22.5 !font-sans !p-0 [&::before]:hidden flex flex-col',
    'border-r border-r-gray-600',
  ),
  tdBase: clsx('!p-0 !text-center !font-sans !text-sm', 'border-r border-r-gray-600'),
} as const;

interface WeekColumnConfig {
  id: number;
  name: string;
  sumFieldName: keyof MonthlyPlanningRow;
  countFieldName: keyof MonthlyPlanningRow | null;
}

const ORDERS_DYNAMICS_COLUMN: WeekColumnConfig = {
  id: 6,
  name: 'Дин. ДРР \nот пред.',
  sumFieldName: 'drrPrevMonth',
  countFieldName: null,
};

const getWeekExportValue = (row: MonthlyPlanningRow, week: WeekColumnConfig): string => {
  const isDynamicsField = week.sumFieldName === 'drrPrevMonth';
  const sum = isDynamicsField
    ? null
    : (row[week.sumFieldName as keyof MonthlyPlanningRow] as number | null | undefined);

  if (week.countFieldName == null) {
    if (isDynamicsField) {
      const percentValue = row.drrPrevMonth;
      return formatFractionPercentNullable(
        percentValue == null ? null : Math.abs(percentValue),
        0,
      ) as string;
    }
    return (formatCurrencyRubNullable(sum) ?? '') as string;
  }

  const count = row[week.countFieldName] as number | null | undefined;
  return `${formatCurrencyRubNullable(sum) ?? ''}\t${count ?? ''}`;
};

const createWeekColumn = (week: WeekColumnConfig): ColumnDef<MonthlyPlanningRow> => {
  const headerBgClass = '!bg-lavender';
  const headerMainClass = clsx(headerBgClass, STYLES.headerMain, '!border-gray-20');
  const headerSubClass = clsx(headerBgClass, STYLES.headerSub, '!border-gray-60');
  const thClassName = clsx(STYLES.thBase, headerBgClass);
  const isSingleColumn = week.countFieldName == null;

  return columnHelper.accessor((row: MonthlyPlanningRow) => row, {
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
                <div className="w-20 flex items-center justify-center">0 %</div>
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
      getExportValue: (cell) => getWeekExportValue(cell.getValue() as MonthlyPlanningRow, week),
      headerLabel: week.name.replace(/\s+/g, ' ').trim(),
      ...(week.sumFieldName === 'drrPrevMonth' && {
        tdStyles: (row: MonthlyPlanningRow) => getDynamicsBgStyleForRow(row),
      }),
    },
    cell: (ctx) => {
      const row = ctx.row.original;
      const isDynamicsField = week.sumFieldName === 'drrPrevMonth';
      const sum = isDynamicsField
        ? null
        : (row[week.sumFieldName as keyof MonthlyPlanningRow] as number | null | undefined);

      if (isSingleColumn) {
        if (isDynamicsField) {
          const percentValue = row.drrPrevMonth;
          return (
            <div className="flex h-full min-h-full w-full items-center justify-center">
              {formatFractionPercentNullable(
                percentValue == null ? null : Math.abs(percentValue),
                0,
              )}
            </div>
          );
        }
        return (
          <div className="flex h-full items-center justify-center">
            {formatCurrencyRubNullable(sum)}
          </div>
        );
      }

      const count = row[week.countFieldName!] as number | null | undefined;
      return (
        <div className="flex h-full">
          <div className="w-25 flex items-center justify-center border-r border-gray-20">
            {formatCurrencyRubNullable(sum)}
          </div>
          <div className="w-20 flex items-center justify-center">{count ?? ''}</div>
        </div>
      );
    },
  }) as ColumnDef<MonthlyPlanningRow>;
};

export const planByWeekDrrBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'plan_by_week_drr',
  columns: [createWeekColumn(ORDERS_DYNAMICS_COLUMN)] as ColumnDef<MonthlyPlanningRow>[],
};

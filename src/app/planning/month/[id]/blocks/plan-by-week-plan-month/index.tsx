import type { ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper, WIDTHS } from '../utils';
import clsx from 'clsx';
import { formatCurrencyRub, formatPercent } from '@/utils/format';
import { OrdersSelect } from '@/shared/ui/orders-select';
import EditableCell from '../../ui/cells/EditableCell';
import { parsePercentInput } from '../lib/parsers';

const parseRubValue = (str: string): number | null => {
  const cleaned = str.replace(/[₽\s]/g, '').trim();
  if (!cleaned) return null;
  const normalized = cleaned.replace(',', '.');
  const num = Number(normalized);
  return Number.isNaN(num) ? null : num;
};

const STYLES = {
  headerMain:
    'h-15 flex items-center justify-center font-semibold text-sm whitespace-pre-line leading-[120%]',
  headerSub: 'h-7.5 flex items-center justify-center font-medium text-sm leading-[100%]',
  cell: 'w-full h-full flex items-center justify-center',
  thBase: '!bg-lavender !font-sans !p-0 [&::before]:hidden flex flex-col',
  tdBase: '!p-0 !text-center !font-sans !text-sm',
} as const;

type PlanProfitFieldName =
  | 'expenses_for_rk'
  | 'percent_buyout';

interface ProfitColumnConfig {
  id: string;
  name: string;
  sum: string;
  fieldName: PlanProfitFieldName;
  format: 'rub' | 'percent';
  header?: () => React.ReactNode;
}

const PROFIT_COLUMNS: ProfitColumnConfig[] = [
  {
    id: 'expenses_for_rk',
    name: 'Расходы на РК',
    sum: '0 ₽',
    fieldName: 'expenses_for_rk',
    format: 'rub',
  },
  {
    id: 'percent_buyout',
    name: '% выкупа',
    sum: '0,00%',
    fieldName: 'percent_buyout',
    format: 'percent',
    header: () => (
      <OrdersSelect
        options={['от заказов', 'от ...']}
        defaultValue="от заказов"
      />
    ),
  },
];

const COLUMN_ID_PREFIX = 'plan_by_week_plan_month_';

const createProfitColumn = (config: ProfitColumnConfig) => {
  const headerBgClass = '!bg-lavender';
  const headerClass = `${headerBgClass} ${STYLES.headerSub}`;
  const thClassName = `${STYLES.thBase} ${headerBgClass}`;

  return columnHelper.accessor(
    (row: MonthlyPlanningRow) => row[config.fieldName],
    {
      id: `${COLUMN_ID_PREFIX}${config.id}`,
      header: () => (
        <div className="flex flex-col h-full w-full">
          <div className={clsx(headerClass, '!border-b !border-gray-300')}>
            {config.header ? config.header() : config.name}
          </div>
          <div className={clsx(headerClass, '!border-b !border-gray')}>
            {config.sum}
          </div>
        </div>
      ),
      size: WIDTHS.MD,
      enableSorting: false,
      meta: {
        thClassName,
        tdClassName: STYLES.tdBase,
      },
      cell: (ctx) => {
        const value = (ctx.getValue() as number | null) ?? null;
        const fieldName = config.fieldName;

        return (
          <div className={clsx('!bg-white', STYLES.cell)}>
            <EditableCell
              value={value}
              nmId={ctx.row.original.nm_id}
              fieldName={fieldName}
              columnId={ctx.column.id as string}
              rowIndex={ctx.row.index}
              formatValue={
                config.format === 'rub'
                  ? formatCurrencyRub
                  : (v) => formatPercent(v, 2)
              }
              parseValue={config.format === 'rub' ? parseRubValue : parsePercentInput}
            />
          </div>
        );
      },
    },
  );
};

const planByWeekPlanMonthBlockColumns = PROFIT_COLUMNS.map((column) => createProfitColumn(column));

const planByWeekPlanMonthGroupColumn = columnHelper.group({
  id: 'plan_by_week_plan_month_prev_30_days',
  header: 'План месяц',
  meta: {
    thClassName:
      '!bg-lavender [&::before]:hidden !border-b !border-gray-300 !max-h-15 !min-h-7.5 !font-sans !font-medium !text-sm !leading-[120%] !text-center !p-0',
  },
  columns: planByWeekPlanMonthBlockColumns,
});

export const planByWeekPlanMonthBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'plan_by_week_plan_month',
  columns: [planByWeekPlanMonthGroupColumn] as ColumnDef<MonthlyPlanningRow>[],
};

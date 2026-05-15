import type { CellContext, ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper, getColumnSortIconState, SORT_ICON_COLUMN_WIDTH, WIDTHS } from '../utils';
import { CELL_FORMAT, type CellFormat } from '../constants';
import clsx from 'clsx';
import { formatCurrencyRub, formatFractionPercent, parseRubValue } from '@/utils/format';
import { OrdersSelect } from '@/shared/ui/orders-select';
import EditableCell from '../../ui/cells/EditableCell';
import { parsePercentInput } from '../lib/parsers';
import { useTableData } from '../../context/TableDataContext';
import type { DrrType } from '../../model/types';
import { ColumnSumHeader } from '@/app/planning/month/[id]/ui/ColumnSumHeader';
import SortIcon from '@/shared/ui/table/SortIcon';
import { PLAN_MONTH_INPUT_LIMITS, withMaxValue } from '../inputLimits';

const STYLES = {
  headerMain: clsx(
    'h-15 flex items-center justify-center font-semibold text-sm whitespace-pre-line',
    'leading-[120%]',
  ),
  headerSub: clsx(
    'h-7.5 min-h-7.5 flex items-center justify-center font-medium text-sm',
    'leading-[100%]',
  ),
  cell: clsx('w-full h-full flex items-center justify-center'),
  thBase: clsx('!bg-lavender !font-sans !p-0 [&::before]:hidden flex flex-col'),
  tdBase: clsx('!p-0 !text-center !font-sans !text-sm'),
} as const;

type PlanProfitFieldName = 'advSum' | 'drrMonth';

interface ProfitColumnConfig {
  id: string;
  name: string;
  fieldName: PlanProfitFieldName;
  format: CellFormat;
  header?: () => React.ReactNode;
  headerFormat: 'currency' | 'fractionPercent';
  maxValue: number;
}

const DrrTypeHeader = () => {
  const { filters, setFilters } = useTableData();

  const currentDrrType = filters?.drrType;
  const defaultValue: DrrType = currentDrrType ?? 'from_orders';

  const handleChange = (value: DrrType) => {
    if (!setFilters) return;

    setFilters((prev) => ({
      ...prev,
      drrType: value,
    }));
  };

  const OPTIONS: readonly DrrType[] = ['from_orders', 'from_buyouts'] as const;

  const renderLabel = (value: DrrType) =>
    value === 'from_orders' ? 'От Заказов' : 'От П. Выкупов';

  return (
    <OrdersSelect
      options={OPTIONS}
      defaultValue={defaultValue}
      onChange={handleChange}
      renderLabel={renderLabel}
      className="w-full min-w-36"
    />
  );
};

const PROFIT_COLUMNS: ProfitColumnConfig[] = [
  {
    id: 'adv_sum',
    name: 'Расходы на РК',
    fieldName: 'advSum',
    format: CELL_FORMAT.RUB,
    headerFormat: 'currency',
    maxValue: PLAN_MONTH_INPUT_LIMITS.adExpenseRub,
  },
  {
    id: 'buyout_percent',
    name: '% выкупа',
    fieldName: 'drrMonth',
    format: CELL_FORMAT.PERCENT,
    header: () => <DrrTypeHeader />,
    headerFormat: 'fractionPercent',
    maxValue: PLAN_MONTH_INPUT_LIMITS.percent,
  },
];

const COLUMN_ID_PREFIX = 'plan_by_week_plan_month_';

const createProfitColumn = (config: ProfitColumnConfig) => {
  const headerBgClass = '!bg-lavender';
  const headerClass = clsx(headerBgClass, STYLES.headerSub);
  const thClassName = clsx(STYLES.thBase, headerBgClass);

  const Cell = ({ ctx }: { ctx: CellContext<MonthlyPlanningRow, number | null> }) => {
    const { filters } = useTableData();
    const isWeeklyCalculation = !!filters?.isWeeklyCalculation;

    const rawAny = ctx.getValue();
    const value = typeof rawAny === 'number' ? rawAny : null;
    const fieldName = config.fieldName;

    const isEditable = !isWeeklyCalculation;

    if (!isEditable) {
      return (
        <div className={clsx('bg-gray-100!', STYLES.cell)}>
          {config.format === CELL_FORMAT.RUB
            ? formatCurrencyRub(value)
            : formatFractionPercent(value, 2)}
        </div>
      );
    }

    return (
      <div className={clsx('bg-white!', STYLES.cell)}>
        <EditableCell
          cell={ctx.cell}
          fieldName={fieldName}
          formatValue={
            config.format === CELL_FORMAT.RUB
              ? formatCurrencyRub
              : (v) => formatFractionPercent(v, 2)
          }
          parseValue={config.format === CELL_FORMAT.RUB ? parseRubValue : parsePercentInput}
          maxValue={config.maxValue}
        />
      </div>
    );
  };

  return columnHelper.accessor((row: MonthlyPlanningRow) => row[config.fieldName], {
    id: `${COLUMN_ID_PREFIX}${config.id}`,
    header: ({ column, table }) => {
      const sortState = getColumnSortIconState(column);
      const canSort = column.getCanSort();
      const sortHandler = column.getToggleSortingHandler();

      return (
        <div className="flex flex-col h-full w-full">
          <div
            className={clsx(
              headerBgClass,
              'flex min-h-9! w-full items-center justify-center border-b border-gray-300 px-0.5 text-center font-medium text-sm leading-[100%]',
            )}
          >
            {config.header ? config.header() : config.name}
          </div>
          <div
            className={clsx(
              headerClass,
              'flex min-w-0 flex-row items-center gap-0.5 px-0.5',
              canSort && 'cursor-pointer',
            )}
            onClick={canSort ? sortHandler : undefined}
            role={canSort ? 'button' : undefined}
            tabIndex={canSort ? 0 : undefined}
          >
            <div className="min-h-0 min-w-0 flex-1 overflow-hidden text-center">
              <ColumnSumHeader
                accessor={config.fieldName}
                format={config.headerFormat}
                fractionDigits={2}
                totals={table.options.meta?.totals}
                className="min-w-0 w-full truncate"
              />
            </div>
            {canSort ? (
              <span className="shrink-0">
                <SortIcon width={14} height={14} sortState={sortState} />
              </span>
            ) : null}
          </div>
        </div>
      );
    },
    size:
      config.format === CELL_FORMAT.RUB
        ? WIDTHS.SM + SORT_ICON_COLUMN_WIDTH
        : WIDTHS.MD + SORT_ICON_COLUMN_WIDTH,
    meta: {
      showSortIcon: false,
      thClassName,
      tdClassName: STYLES.tdBase,
      fieldName: config.fieldName,
      parseValue: withMaxValue(
        config.format === CELL_FORMAT.RUB ? parseRubValue : parsePercentInput,
        config.maxValue,
      ),
      getExportValue: (cell) => {
        const rawAny = cell.getValue();
        const value = typeof rawAny === 'number' ? rawAny : null;

        if (config.format === CELL_FORMAT.RUB) {
          return formatCurrencyRub(value);
        }

        return formatFractionPercent(value, 2);
      },
    },
    cell: (ctx) => <Cell ctx={ctx} />,
  });
};

const planByWeekPlanMonthBlockColumns = PROFIT_COLUMNS.map((column) => createProfitColumn(column));

const planByWeekPlanMonthGroupColumn = columnHelper.group({
  id: 'plan_by_week_plan_month_prev_30_days',
  header: 'План ДРР',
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

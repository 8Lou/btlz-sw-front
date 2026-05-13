import type { ColumnDef } from '@tanstack/react-table';
import clsx from 'clsx';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper, SORT_ICON_COLUMN_WIDTH, WIDTHS } from '../utils';
import { OrdersSelect } from '@/shared/ui/orders-select';
import EditableCell from '../../ui/cells/EditableCell';
import {
  formatCurrencyRubNullable,
  formatFractionPercentNullable,
  formatNumberNullable,
  parseNumberValue,
} from '@/utils/format';
import { parsePercentInput } from '../lib/parsers';
import {
  formatForecastMarketPercentCellLabel,
  formatForecastMarketPercentLabel,
  getForecastMarketPercentTdClassName,
} from '@/app/planning/month/[id]/lib/forecast-market-display';
import { PLAN_MONTH_INPUT_LIMITS, withMaxValue } from '../inputLimits';
import { getEffectiveForecastValue } from '@/app/planning/month/[id]/lib/forecast-effective-value';
import { ColumnSumHeader } from '@/app/planning/month/[id]/ui/ColumnSumHeader';
import { useCellOptimisticStore } from '../../store/cellOptimisticStore';
import { useTableData } from '../../context/TableDataContext';
import type { PlanType } from '../../model/types';

const MONTHLY_FORECAST_ORDERS_OPTIONS: readonly PlanType[] = [
  'orders_sum',
  'orders_count',
  'buyouts_sum',
  'buyouts_count',
] as const;

const PLAN_TYPE_LABELS: Record<PlanType, string> = {
  orders_sum: 'Заказы, руб.',
  orders_count: 'Заказы, шт.',
  buyouts_sum: 'Выкупы, руб.',
  buyouts_count: 'Выкупы, шт.',
};

const MonthlyForecastOrdersHeader = () => {
  const { filters, setFilters } = useTableData();

  const currentPlanType = filters?.planType;
  const defaultValue =
    currentPlanType && MONTHLY_FORECAST_ORDERS_OPTIONS.includes(currentPlanType)
      ? currentPlanType
      : MONTHLY_FORECAST_ORDERS_OPTIONS[0];

  const handleChange = (value: PlanType) => {
    if (!setFilters) return;

    setFilters((prev) => ({
      ...prev,
      planType: value,
    }));
  };

  return (
    <OrdersSelect
      options={MONTHLY_FORECAST_ORDERS_OPTIONS}
      defaultValue={defaultValue}
      onChange={handleChange}
      renderLabel={(value) => PLAN_TYPE_LABELS[value]}
    />
  );
};

const ForecastSumCell = ({ row }: { row: MonthlyPlanningRow }) => {
  const { filters } = useTableData();
  const patch = useCellOptimisticStore((s) => s.patches.get(row.nmId));
  const value = getEffectiveForecastValue(row, patch, filters?.planType);

  return <div>{formatCurrencyRubNullable(value)}</div>;
};

const monthlyForecastSharedStyles = clsx(
  'max-h-17! min-h-7.5! p-0! text-center!',
  'bg-weekly-header! font-sans! font-medium! text-sm! leading-[120%]',
);
const periodSharedStyles = clsx(
  'bg-white! p-0! text-center! font-sans! font-medium! text-sm! leading-[120%]',
  'flex items-center justify-center',
);

const marketForecastReadOnlyCellStyles = clsx(
  'bg-gray-100! p-0! text-center! font-sans! font-medium! text-sm! leading-[120%]!',
  'flex items-center justify-center',
);

const monthlyForecastColumns = [
  columnHelper.group({
    id: 'forecast_group',
    header: 'Прогноз плана месяц',
    meta: {
      thClassName: clsx(
        '[&::before]:hidden !border-b !border-gray-300',
        monthlyForecastSharedStyles,
      ),
    },
    columns: [
      columnHelper.accessor((row) => row.marketPeriod1 ?? null, {
        id: 'period_1',
        header: 'Период\n1, шт',
        size: WIDTHS.XSM + SORT_ICON_COLUMN_WIDTH,
        meta: {
          showSortIcon: true,
          thClassName: clsx('border-b border-gray-600', monthlyForecastSharedStyles),
          tdClassName: periodSharedStyles,
          fieldName: 'marketPeriod1',
          parseValue: withMaxValue(parseNumberValue, PLAN_MONTH_INPUT_LIMITS.count),
          getExportValue: (cell) => String(cell.getValue() ?? ''),
        },
        cell: (ctx) => (
          <EditableCell
            cell={ctx.cell}
            fieldName="marketPeriod1"
            formatValue={formatNumberNullable}
            parseValue={parseNumberValue}
            maxValue={PLAN_MONTH_INPUT_LIMITS.count}
          />
        ),
      }),
      columnHelper.accessor((row) => row.marketPeriod2 ?? null, {
        id: 'period_2',
        header: 'Период\n2, шт',
        size: WIDTHS.XSM + SORT_ICON_COLUMN_WIDTH,
        meta: {
          showSortIcon: true,
          thClassName: clsx('border-b border-gray-600', monthlyForecastSharedStyles),
          tdClassName: clsx(periodSharedStyles),
          fieldName: 'marketPeriod2',
          parseValue: withMaxValue(parseNumberValue, PLAN_MONTH_INPUT_LIMITS.count),
          getExportValue: (cell) => String(cell.getValue() ?? ''),
        },
        cell: (ctx) => (
          <EditableCell
            cell={ctx.cell}
            fieldName="marketPeriod2"
            formatValue={formatNumberNullable}
            parseValue={parseNumberValue}
            maxValue={PLAN_MONTH_INPUT_LIMITS.count}
          />
        ),
      }),
      columnHelper.accessor((row) => row.forecastMarketPercent ?? null, {
        id: 'market_forecast',
        header: 'Прогноз\nрынка, %',
        size: WIDTHS.XSM + SORT_ICON_COLUMN_WIDTH,
        meta: {
          showSortIcon: true,
          thClassName: clsx('border-b border-gray-600', monthlyForecastSharedStyles),
          tdClassName: (row: MonthlyPlanningRow) =>
            getForecastMarketPercentTdClassName(row, marketForecastReadOnlyCellStyles),
          getExportValue: (cell) => formatForecastMarketPercentLabel(cell.getValue()),
        },
        cell: (ctx) => <div>{formatForecastMarketPercentCellLabel(ctx.row.original)}</div>,
      }),
      columnHelper.accessor((row) => row.forecastDaysInStock ?? row.daysInStock ?? null, {
        id: 'forecast_days_available',
        header: 'Прогноз\nдней\nв наличии',
        size: WIDTHS.XSM + SORT_ICON_COLUMN_WIDTH,
        meta: {
          showSortIcon: true,
          thClassName: clsx('border-b border-gray-600', monthlyForecastSharedStyles),
          tdClassName: periodSharedStyles,
          fieldName: 'forecastDaysInStock',
          parseValue: withMaxValue(parseNumberValue, PLAN_MONTH_INPUT_LIMITS.daysInStock),
          getExportValue: (cell) => String(cell.getValue() ?? ''),
        },
        cell: (ctx) => (
          <EditableCell
            cell={ctx.cell}
            fieldName="forecastDaysInStock"
            formatValue={formatNumberNullable}
            parseValue={parseNumberValue}
            maxValue={PLAN_MONTH_INPUT_LIMITS.daysInStock}
          />
        ),
      }),
      columnHelper.accessor((row) => row.forecastSalesTrend ?? null, {
        id: 'forecast_sales_trend',
        header: 'Прогноз\nтренда\nпродаж',
        size: WIDTHS.XSM + SORT_ICON_COLUMN_WIDTH,
        meta: {
          showSortIcon: true,
          thClassName: clsx('border-b border-gray-600', monthlyForecastSharedStyles),
          tdClassName: periodSharedStyles,
          fieldName: 'forecastSalesTrend',
          parseValue: withMaxValue(parsePercentInput, PLAN_MONTH_INPUT_LIMITS.percent),
          getExportValue: (cell) => formatFractionPercentNullable(cell.getValue(), 2) ?? '',
        },
        cell: (ctx) => (
          <EditableCell
            cell={ctx.cell}
            fieldName="forecastSalesTrend"
            formatValue={(v) => formatFractionPercentNullable(v, 2)}
            parseValue={parsePercentInput}
            maxValue={PLAN_MONTH_INPUT_LIMITS.percent}
          />
        ),
      }),
      columnHelper.accessor((row) => row.forecastExternalSales ?? null, {
        id: 'forecast_external_sales',
        header: 'Прогноз\nпродаж\nвнешки',
        size: WIDTHS.XSM + SORT_ICON_COLUMN_WIDTH,
        meta: {
          showSortIcon: true,
          thClassName: clsx('border-b border-gray-600', monthlyForecastSharedStyles),
          tdClassName: periodSharedStyles,
          fieldName: 'forecastExternalSales',
          parseValue: withMaxValue(parsePercentInput, PLAN_MONTH_INPUT_LIMITS.percent),
          getExportValue: (cell) => formatFractionPercentNullable(cell.getValue(), 2) ?? '',
        },
        cell: (ctx) => (
          <EditableCell
            cell={ctx.cell}
            fieldName="forecastExternalSales"
            formatValue={(v) => formatFractionPercentNullable(v, 2)}
            parseValue={parsePercentInput}
            maxValue={PLAN_MONTH_INPUT_LIMITS.percent}
          />
        ),
      }),
      columnHelper.group({
        id: 'orders',
        header: () => <MonthlyForecastOrdersHeader />,
        meta: {
          thClassName: clsx(
            '[&::before]:hidden !border-b !border-gray-300',
            monthlyForecastSharedStyles,
            'h-8.75! min-h-8.75!',
          ),
        },
        columns: [
          columnHelper.accessor((row) => row.forecastPlanMonthSum ?? null, {
            id: 'forecast_plan_month_sum',
            header: ({ table }) => (
              <ColumnSumHeader
                accessor="forecastPlanMonthSum"
                format="currency"
                totals={table.options.meta?.totals}
                className="w-full text-center"
              />
            ),
            size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
            meta: {
              showSortIcon: true,
              thClassName: clsx('border-b border-gray-600', monthlyForecastSharedStyles),
              tdClassName: clsx('bg-gray-100', 'flex items-center justify-center'),
              getExportValue: (cell) => formatCurrencyRubNullable(cell.getValue()) ?? '',
            },
            cell: (ctx) => <ForecastSumCell row={ctx.row.original} />,
          }),
          columnHelper.accessor((row) => row.forecastPlanMonthCount ?? null, {
            id: 'forecast_plan_month_count',
            header: ({ table }) => (
              <ColumnSumHeader
                accessor="forecastPlanMonthCount"
                format="number"
                totals={table.options.meta?.totals}
                className="w-full text-center"
              />
            ),
            size: WIDTHS.XSM + SORT_ICON_COLUMN_WIDTH,
            meta: {
              showSortIcon: true,
              thClassName: clsx('border-b border-gray-600', monthlyForecastSharedStyles),
              tdClassName: clsx('bg-gray-100', 'flex items-center justify-center'),
              getExportValue: (cell) => formatNumberNullable(cell.getValue()) ?? '',
            },
            cell: (ctx) => <div>{formatNumberNullable(ctx.getValue())}</div>,
          }),
        ],
      }),
    ],
  }),
];

export const monthlyForecastBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'monthly_forecast',
  columns: monthlyForecastColumns as ColumnDef<MonthlyPlanningRow>[],
};

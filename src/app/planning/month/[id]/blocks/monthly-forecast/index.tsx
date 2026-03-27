import type { ColumnDef } from '@tanstack/react-table';
import clsx from 'clsx';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper, WIDTHS } from '../utils';
import { OrdersSelect } from '@/shared/ui/orders-select';
import EditableCell from '../../ui/cells/EditableCell';
import { formatCurrencyRubNullable, formatNumberNullable, parseNumberValue } from '@/utils/format';
import {
  formatForecastMarketPercentCellLabel,
  formatForecastMarketPercentLabel,
  getForecastMarketPercentTdClassName,
} from '@/app/planning/month/[id]/lib/forecast-market-display';
import { ColumnSumHeader } from '@/app/planning/month/[id]/ui/ColumnSumHeader';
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

const monthlyForecastSharedStyles = clsx(
  '!max-h-15 !min-h-7.5 !p-0 !text-center',
  '!bg-weekly-header !font-sans !font-medium !text-sm !leading-[120%]',
);
const periodSharedStyles = clsx(
  '!bg-white !p-0 !text-center !font-sans !font-medium !text-sm !leading-[120%]',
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
        header: 'Период 1, шт',
        size: WIDTHS.XSM,
        enableSorting: false,
        meta: {
          thClassName: clsx('border-b border-gray-600', monthlyForecastSharedStyles),
          tdClassName: periodSharedStyles,
          fieldName: 'marketPeriod1',
          disableCellSelection: true,
          getExportValue: (cell) => String(cell.getValue() ?? ''),
        },
        cell: (ctx) => (
          <EditableCell
            value={ctx.getValue()}
            nmId={ctx.row.original.nmId}
            fieldName="marketPeriod1"
            cellId={ctx.cell.id}
            formatValue={formatNumberNullable}
            parseValue={parseNumberValue}
          />
        ),
      }),
      columnHelper.accessor((row) => row.marketPeriod2 ?? null, {
        id: 'period_2',
        header: 'Период 2, шт',
        size: WIDTHS.XSM,
        enableSorting: false,
        meta: {
          thClassName: clsx('border-b border-gray-600', monthlyForecastSharedStyles),
          tdClassName: clsx(periodSharedStyles),
          fieldName: 'marketPeriod2',
          disableCellSelection: true,
          getExportValue: (cell) => String(cell.getValue() ?? ''),
        },
        cell: (ctx) => (
          <EditableCell
            value={ctx.getValue()}
            nmId={ctx.row.original.nmId}
            fieldName="marketPeriod2"
            cellId={ctx.cell.id}
            formatValue={formatNumberNullable}
            parseValue={parseNumberValue}
          />
        ),
      }),
      columnHelper.accessor((row) => row.forecastMarketPercent ?? null, {
        id: 'market_forecast',
        header: 'Прогноз рынка, %',
        size: WIDTHS.XSM,
        enableSorting: false,
        meta: {
          thClassName: clsx('border-b border-gray-600', monthlyForecastSharedStyles),
          tdClassName: (row: MonthlyPlanningRow) =>
            getForecastMarketPercentTdClassName(row, periodSharedStyles),
          getExportValue: (cell) => formatForecastMarketPercentLabel(cell.getValue()),
        },
        cell: (ctx) => <div>{formatForecastMarketPercentCellLabel(ctx.row.original)}</div>,
      }),
      columnHelper.accessor((row) => row.forecastDaysInStock ?? row.daysInStock ?? null, {
        id: 'forecast_days_available',
        header: 'Прогноз дней в наличии',
        size: WIDTHS.XSM,
        enableSorting: false,
        meta: {
          thClassName: clsx('border-b border-gray-600', monthlyForecastSharedStyles),
          tdClassName: periodSharedStyles,
          fieldName: 'forecastDaysInStock',
          disableCellSelection: true,
          getExportValue: (cell) => String(cell.getValue() ?? ''),
        },
        cell: (ctx) => (
          <EditableCell
            value={ctx.getValue()}
            nmId={ctx.row.original.nmId}
            fieldName="forecastDaysInStock"
            cellId={ctx.cell.id}
            formatValue={formatNumberNullable}
            parseValue={parseNumberValue}
          />
        ),
      }),
      columnHelper.group({
        id: 'orders',
        header: () => <MonthlyForecastOrdersHeader />,
        meta: {
          thClassName: clsx(
            '!h-7.25 [&::before]:hidden !border-b !border-gray-300',
            monthlyForecastSharedStyles,
          ),
        },
        columns: [
          columnHelper.accessor((row) => row.forecastPlanMonthSum ?? null, {
            id: 'forecast_plan_month_sum',
            header: () => (
              <ColumnSumHeader
                accessor="forecastPlanMonthSum"
                format="currency"
                className="w-full text-center"
              />
            ),
            size: WIDTHS.SM,
            enableSorting: false,
            meta: {
              thClassName: clsx('border-b border-gray-600', monthlyForecastSharedStyles),
              tdClassName: clsx('bg-gray-light', 'flex items-center justify-center'),
              getExportValue: (cell) => formatCurrencyRubNullable(cell.getValue()) ?? '',
            },
            cell: (ctx) => <div>{formatCurrencyRubNullable(ctx.getValue())}</div>,
          }),
          columnHelper.accessor((row) => row.forecastPlanMonthCount ?? null, {
            id: 'forecast_plan_month_count',
            header: () => (
              <ColumnSumHeader
                accessor="forecastPlanMonthCount"
                format="number"
                className="w-full text-center"
              />
            ),
            size: WIDTHS.XSM,
            enableSorting: false,
            meta: {
              thClassName: clsx('border-b border-gray-600', monthlyForecastSharedStyles),
              tdClassName: clsx('bg-gray-light', 'flex items-center justify-center'),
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

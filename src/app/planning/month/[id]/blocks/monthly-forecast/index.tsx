import type { ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper, WIDTHS } from '../utils';
import { OrdersSelect } from '@/shared/ui/orders-select';
import EditableCell from '../../ui/cells/EditableCell';
import { formatPercentDynamic } from '@/utils/format';

const MONTHLY_FORECAST_ORDERS_OPTIONS = ['Заказы, руб.', 'Заказы, шт.', 'Выкупы, руб.', 'Выкупы, шт.'] as const;

const MARKET_FORECAST_PERCENT = 2;
const FORECAST_DAYS_AVAILABLE = 0;
const ORDERS_VALUE_1 = 0;
const ORDERS_VALUE_2 = 0;

const monthlyForecastSharedStyles =
  '!max-h-15 !min-h-7.5 !bg-weekly-header !font-sans !font-medium !text-sm !leading-[120%] !text-center !p-0';
const periodSharedStyles =
  '!bg-white !p-0 !text-center !font-sans !font-medium !text-sm !leading-[120%] flex items-center justify-center';

const monthlyForecastColumns = [
  columnHelper.group({
    id: 'forecast_group',
    header: 'Прогноз плана месяц',
    meta: {
      thClassName: `[&::before]:hidden !border-b !border-gray-300 ${monthlyForecastSharedStyles}`,
    },
    columns: [
      columnHelper.accessor(
        (row) => row.market_period_1 ?? null,
        {
          id: 'period_1',
          header: 'Период 1, шт',
          size: WIDTHS.XSM,
          enableSorting: false,
          meta: {
            thClassName: `border-b border-gray-600 ${monthlyForecastSharedStyles}`,
            tdClassName: periodSharedStyles,
            fieldName: 'market_period_1',
          },
          cell: (ctx) => (
            <EditableCell
              value={ctx.getValue()}
              nmId={ctx.row.original.nm_id}
              fieldName="market_period_1"
              cellId={ctx.cell.id}
            />
          ),
        },
      ),
      columnHelper.accessor(
        (row) => row.market_period_2 ?? null,
        {
          id: 'period_2',
          header: 'Период 2, шт',
          size: WIDTHS.XSM,
          enableSorting: false,
          meta: {
            thClassName: `border-b border-gray-600 ${monthlyForecastSharedStyles}`,
            tdClassName: periodSharedStyles,
            fieldName: 'market_period_2',
          },
          cell: (ctx) => (
            <EditableCell
              value={ctx.getValue()}
              nmId={ctx.row.original.nm_id}
              fieldName="market_period_2"
              cellId={ctx.cell.id}
            />
          ),
        },
      ),
      columnHelper.accessor(
        () => MARKET_FORECAST_PERCENT,
        {
          id: 'market_forecast',
          header: 'Прогноз рынка, %',
          size: WIDTHS.XSM,
          enableSorting: false,
          meta: {
            thClassName: `border-b border-gray-600 ${monthlyForecastSharedStyles}`,
            tdClassName: () => {
              const value = MARKET_FORECAST_PERCENT;
              return value > 0 ? '!bg-success-light' : '!bg-gray-light';
            },
          },
          cell: (ctx) => {
            const value = ctx.getValue();
            return <div>{formatPercentDynamic(value)}</div>;
          },
        },
      ),
      columnHelper.accessor(
        (row) => row.forecast_days_available ?? FORECAST_DAYS_AVAILABLE,
        {
          id: 'forecast_days_available',
          header: 'Прогноз дней в наличии',
          size: WIDTHS.XSM,
          enableSorting: false,
          meta: {
            thClassName: `border-b border-gray-600 ${monthlyForecastSharedStyles}`,
            tdClassName: periodSharedStyles,
            fieldName: 'forecast_days_available',
          },
          cell: (ctx) => (
            <EditableCell
              value={ctx.getValue()}
              nmId={ctx.row.original.nm_id}
              fieldName="forecast_days_available"
              cellId={ctx.cell.id}
            />
          ),
        },
      ),
      columnHelper.group({
        id: 'orders',
        header: () => (
          <OrdersSelect
            options={[...MONTHLY_FORECAST_ORDERS_OPTIONS]}
            defaultValue="Заказы, руб."
          />
        ),
        meta: {
          thClassName: `!h-7.25 [&::before]:hidden !border-b !border-gray-300 ${monthlyForecastSharedStyles}`,
        },
        columns: [
          columnHelper.accessor(
            () => ORDERS_VALUE_1,
            {
              id: 'value_1',
              header: '0',
              size: WIDTHS.SM,
              enableSorting: false,
              meta: {
                thClassName: `border-b border-gray-600 ${monthlyForecastSharedStyles}`,
                tdClassName: 'bg-gray-light',
              },
              cell: (ctx) => <div>{ctx.getValue()}</div>,
            },
          ),
          columnHelper.accessor(
            () => ORDERS_VALUE_2,
            {
              id: 'value_2',
              header: '0',
              size: WIDTHS.XSM,
              enableSorting: false,
              meta: {
                thClassName: `border-b border-gray-600 ${monthlyForecastSharedStyles}`,
                tdClassName: 'bg-gray-light',
              },
              cell: (ctx) => <div>{ctx.getValue()}</div>,
            },
          ),
        ],
      }),
    ],
  }),
];

export const monthlyForecastBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'monthly_forecast',
  columns: monthlyForecastColumns as ColumnDef<MonthlyPlanningRow>[],
};
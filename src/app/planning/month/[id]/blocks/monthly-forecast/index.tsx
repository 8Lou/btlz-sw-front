import type { ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper, WIDTHS } from '../utils';
import { OrdersSelect } from '@/shared/ui/orders-select';
import EditableCell from '../../ui/cells/EditableCell';

function OrdersHeaderSelect() {
  const options = ['Заказы, руб.', 'Заказы, шт.', 'Выкупы, руб.', 'Выкупы, шт.'];

  return <OrdersSelect options={options} defaultValue="Заказы, руб." />;
}

const monthlyForecastSharedStyles = "!max-h-15 !min-h-7.5 !bg-[#FFEDFF] !font-sans !font-medium !text-sm !leading-[120%] !text-center !p-0"
const periodSharedStyles = '!bg-white !p-0 !text-center !font-sans !font-medium !text-sm !leading-[120%] flex items-center justify-center'

const monthlyForecastColumns = [
  columnHelper.group({
    id: 'forecast_group',
    header: 'Прогноз плана месяц',
    meta: {
      thClassName: `[&::before]:hidden !border-b !border-[#DBDFE9] ${monthlyForecastSharedStyles}`,
    },
    columns: [
      columnHelper.accessor(
        (row) => {
          return row.market_period_1 ?? null;
        },
        {
          id: 'period_1',
          header: 'Период 1, шт',
          size: WIDTHS.XSM,
          enableSorting: false,
          meta: {
            thClassName: `border-b border-[#78829D] ${monthlyForecastSharedStyles}`,
            tdClassName: periodSharedStyles,
          },
          cell: (ctx) => {
            return (
              <EditableCell
                value={ctx.getValue()}
                nmId={ctx.row.original.nm_id}
                fieldName="market_period_1"
              />
            );
          },
        },
      ),
      columnHelper.accessor(
        (row) => {
          return row.market_period_2 ?? null;
        },
        {
          id: 'period_2',
          header: 'Период 2, шт',
          size: WIDTHS.XSM,
          enableSorting: false,
          meta: {
            thClassName: `border-b border-[#78829D] ${monthlyForecastSharedStyles}`,
            tdClassName: periodSharedStyles,
          },
          cell: (ctx) => {
            return (
              <EditableCell
                value={ctx.getValue()}
                nmId={ctx.row.original.nm_id}
                fieldName="market_period_2"
              />
            );
          },
        },
      ),
      columnHelper.accessor(
        () => {
          return 2; // TODO need connect data
        },
        {
          id: 'market_forecast',
          header: 'Прогноз рынка, %',
          size: WIDTHS.XSM,
          enableSorting: false,
          meta: {
            thClassName: `border-b border-[#78829D] ${monthlyForecastSharedStyles}`,
            tdClassName: () => {
              const value = 2; // TODO need connect data
              const bgClass = value > 0 ? '!bg-[#EAFFF1]' : '!bg-[#F9F9F9]';
              return bgClass;
            },
          },
          cell: (ctx) => {
            const value = ctx.getValue();
            const formatValue = (val: number) => {
              if (val === 0) return '0,00%';
              if (val > 0) return `+ ${val}%`;
              return `${val}%`;
            };
            return <div>{formatValue(value)}</div>;
          },
        },
      ),
      columnHelper.accessor(
        () => {
          return 0;
        },
        {
          id: 'forecast_days_available',
          header: 'Прогноз дней в наличии',
          size: WIDTHS.XSM,
          enableSorting: false,
          meta: {
            thClassName: `border-b border-[#78829D] ${monthlyForecastSharedStyles}`,
            tdClassName: 'bg-white',
          },
          cell: (ctx) => {
            const value = ctx.getValue();
            return <div>{value}</div>;
          },
        },
      ),
      columnHelper.group({
        id: 'orders',
        header: () => <OrdersHeaderSelect />,
        meta: {
          thClassName: `!h-7.25 [&::before]:hidden !border-b !border-[#DBDFE9] ${monthlyForecastSharedStyles}`,
        },
        columns: [
          columnHelper.accessor(
            () => {
              return 0;
            },
            {
              id: 'value_1',
              header: '0',
              size: WIDTHS.SM,
              enableSorting: false,
              meta: {
                thClassName: `border-b border-[#78829D] ${monthlyForecastSharedStyles}`,
                tdClassName: 'bg-white',
              },
              cell: (ctx) => {
                const value = ctx.getValue();
                return <div>{value}</div>;
              },
            },
          ),
          columnHelper.accessor(
            () => {
              return 0;
            },
            {
              id: 'value_2',
              header: '0',
              size: WIDTHS.XSM,
              enableSorting: false,
              meta: {
                thClassName: `border-b border-[#78829D] ${monthlyForecastSharedStyles}`,
                tdClassName: 'bg-[#F9F9F9]',
              },
              cell: (ctx) => {
                const value = ctx.getValue();
                return <div>{value}</div>;
              },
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
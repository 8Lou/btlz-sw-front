import { columnHelper, WIDTHS } from '../utils';
import { OrdersSelect } from '@/shared/ui/orders-select';

function OrdersHeaderSelect() {
  const options = ['Заказы, руб.', 'Заказы, шт.', 'Выкупы, руб.', 'Выкупы, шт.'];

  return <OrdersSelect options={options} defaultValue="Заказы, руб." />;
}

const monthlyForecastSharedStyles = "!max-h-15 !min-h-7.5 !bg-[#FFEDFF] !font-sans !font-medium !text-sm !leading-[120%] !text-center !p-0"

export const monthlyForecastGroup = columnHelper.group({
  id: 'forecast_group',
  header: 'Прогноз плана месяц',
  meta: {
    thClassName:
      `[&::before]:hidden !border-b !border-[#DBDFE9] ${monthlyForecastSharedStyles}`,
  },
  columns: [
    columnHelper.accessor(
      () => {
        return 0;
      },
      {
        id: 'period_1',
        header: 'Период 1, шт',
        size: WIDTHS.XSM,
        enableSorting: false,
        meta: {
          thClassName: monthlyForecastSharedStyles,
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
        id: 'period_2',
        header: 'Период 2, шт',
        size: WIDTHS.XSM,
        enableSorting: false,
        meta: {
          thClassName: monthlyForecastSharedStyles,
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
        return 2;
      },
      {
        id: 'market_forecast',
        header: 'Прогноз рынка, %',
        size: WIDTHS.XSM,
        enableSorting: false,
        meta: {
          thClassName: monthlyForecastSharedStyles,
          tdClassName: () => {
            const value = 2;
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
          thClassName: monthlyForecastSharedStyles,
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
        thClassName: `!h-7.25 [&::before]:hidden ${monthlyForecastSharedStyles}`,
      },
      columns: [
        columnHelper.accessor(
          () => {
            return 0;
          },
          {
            id: 'value_1',
            header: '0',
            size: WIDTHS.XSM,
            enableSorting: false,
            meta: {
              thClassName: `border-t border-[#DBDFE9] ${monthlyForecastSharedStyles}`,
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
              thClassName: `border-t border-[#DBDFE9] ${monthlyForecastSharedStyles}`,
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
});

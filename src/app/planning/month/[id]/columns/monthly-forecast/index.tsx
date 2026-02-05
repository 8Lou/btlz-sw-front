import { useState } from 'react';
import { columnHelper, WIDTHS } from '../utils';

function OrdersHeaderSelect() {
  const [selectedValue, setSelectedValue] = useState('Заказы');
  const options = ['Заказы, руб.', 'Заказы, шт.', 'Выкупы, руб.', 'Выкупы, шт.',];

  return (
    <div className="w-full flex items-center justify-center">
      <select
        value={selectedValue}
        onChange={(e) => setSelectedValue(e.target.value)}
        className="w-full h-7.25 text-sm font-medium bg-white outline-none cursor-pointer transition-colors text-center"
        onClick={(e) => e.stopPropagation()}
        style={{ minWidth: '100px' }}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

export const monthlyForecastGroup = columnHelper.group({
  id: 'forecast_group',
  header: 'Прогноз плана месяц',
  meta: {
    thClassName: '[&::before]:hidden !bg-[#FFEDFF] !font-medium !border-b !border-[#DBDFE9] !leading-[120%]',
  },
  columns: [
    columnHelper.accessor(
      (row) => {
        return row.forecast_plan_month || 0;
      },
      {
        id: 'period_1',
        header: 'Период 1, шт',
        size: WIDTHS.XSM,
        enableSorting: false,
        meta: {
          thClassName: '!bg-[#FFEDFF] !font-medium leading-[120%]',
          tdClassName: 'bg-white',
        },
        cell: (ctx) => {
          const value = ctx.getValue();
          return (
            <div className="px-2 py-1 text-sm font-normal text-nowrap">
              {value}
            </div>
          );
        },
      }
    ),
    columnHelper.accessor(
      (row) => {
        return row.plan_month || 0;
      },
      {
        id: 'period_2',
        header: 'Период 2, шт',
        size: WIDTHS.XSM,
        enableSorting: false,
        meta: {
          thClassName: '!bg-[#FFEDFF] !font-medium leading-[120%]',
          tdClassName: 'bg-white',
        },
        cell: (ctx) => {
          const value = ctx.getValue();
          return (
            <div className="px-2 py-1 text-sm font-normal text-nowrap">
              {value}
            </div>
          );
        },
      }
    ),
    columnHelper.accessor(
      (row) => {
        return row.orders_sum || 0;
      },
      {
        id: 'market_forecast',
        header: 'Прогноз рынка, %',
        size: WIDTHS.XSM,
        enableSorting: false,
        meta: {
          thClassName: '!bg-[#FFEDFF] !font-medium leading-[120%]',
          tdClassName: 'bg-white',
        },
        cell: (ctx) => {
          const value = ctx.getValue();
          return (
            <div className="px-2 py-1 text-sm font-normal text-nowrap">
              {value}
            </div>
          );
        },
      }
    ),
    columnHelper.accessor(
      (row) => {
        return row.orders_sum || 0;
      },
      {
        id: 'forecast_days_available',
        header: 'Прогноз дней в наличии',
        size: WIDTHS.XSM,
        enableSorting: false,
        meta: {
          thClassName: '!bg-[#FFEDFF] !font-medium leading-[120%]',
          tdClassName: 'bg-white',
        },
        cell: (ctx) => {
          const value = ctx.getValue();
          return (
            <div className="px-2 py-1 text-sm font-normal text-nowrap">
              {value}
            </div>
          );
        },
      }
    ),
    columnHelper.group({
      id: 'orders',
      header: () => <OrdersHeaderSelect />,
      meta: {
        thClassName: '!p-0 !h-7.25 [&::before]:hidden !bg-[#FFEDFF] !font-medium leading-[120%]',
      },
      columns: [
        columnHelper.accessor(
          (row) => {
            return row.forecast_plan_month || 0;
          },
          {
            id: 'value_1',
            header: '1',
            size: WIDTHS.XSM,
            enableSorting: false,
            meta: {
              thClassName: '!bg-[#FFEDFF] !font-medium leading-[120%] border-t border-[#DBDFE9]',
              tdClassName: 'bg-white',
            },
            cell: (ctx) => {
              const value = ctx.getValue();
              return (
                <div className="px-2 py-1 text-sm font-normal text-nowrap">
                  {value}
                </div>
              );
            },
          }
        ),
        columnHelper.accessor(
          (row) => {
            return row.plan_month || 0;
          },
          {
            id: 'value_2',
            header: '2',
            size: WIDTHS.XSM,
            enableSorting: false,
            meta: {
              thClassName: '!bg-[#FFEDFF] !font-medium border-t border-[#DBDFE9] leading-[120%]',
              tdClassName: 'bg-white',
            },
            cell: (ctx) => {
              const value = ctx.getValue();
              return (
                <div className="px-2 py-1 text-sm font-normal text-nowrap">
                  {value}
                </div>
              );
            },
          }
        ),
      ],
    }),
  ],
});

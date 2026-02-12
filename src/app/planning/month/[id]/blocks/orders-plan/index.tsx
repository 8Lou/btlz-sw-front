import type { ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper, WIDTHS } from '../utils';
import { formatCurrencyRub } from '@/utils/format';

const ordersPlanBorderBottomLight = 'border-b-1 border-b-gray-300';
const ordersPlanBorderBottomDark = 'border-b-1 border-b-gray-600';
const ordersPlanBorderRight = 'border-r-1 border-r-gray-600';
const fontStyle =  '!font-sans !font-medium'

const ordersPlanGroupThClassName = `${ordersPlanBorderBottomLight} !bg-coral-light [&::before]:hidden ${fontStyle}`;
const ordersPlanGroupThWithRightBorder = `${ordersPlanGroupThClassName} ${ordersPlanBorderRight}`;
const ordersPlanLeafThClassName = `${ordersPlanBorderBottomDark} ${fontStyle} !bg-coral-light `;
const ordersPlanLeafThWithRightBorder = `${ordersPlanLeafThClassName} ${ordersPlanBorderRight}`;

const ordersPlanTdClassName = 'bg-gray-100 text-center';

function weekGroup(weekKey: number, _periodLabel: string) {
  const sumKey = `orders_sum_w${weekKey}` as keyof MonthlyPlanningRow;
  const countKey = `orders_count_w${weekKey}` as keyof MonthlyPlanningRow;
  return [
    columnHelper.accessor((row) => row[sumKey] as number, {
      id: `orders_plan_w${weekKey}_sum`,
      header: '0 ₽',
      enableSorting: false,
      size: WIDTHS.SM,
      meta: {
        thClassName: ordersPlanLeafThClassName,
        tdClassName: ordersPlanTdClassName,
      },
      cell: ({ getValue }) => (
        <span className="text-center block w-full">{formatCurrencyRub(getValue())}</span>
      ),
    }),
    columnHelper.accessor((row) => row[countKey] as number, {
      id: `orders_plan_w${weekKey}_count`,
      header: '0',
      enableSorting: false,
      size: WIDTHS.XSM,
      meta: {
        thClassName: ordersPlanLeafThClassName,
        tdClassName: ordersPlanTdClassName,
      },
      cell: (ctx) => (
        <span className="text-center block w-full">{ctx.getValue() ?? '0'}</span>
      ),
    }),
  ];
}

const ordersPlanBlockColumns = [
  columnHelper.group({
    id: 'orders_plan_section',
    header: 'План по Заказам',
    meta: {
      thClassName: ordersPlanGroupThWithRightBorder,
    },
    columns: [
      columnHelper.group({
        id: 'orders_plan_week_1',
        header: 'Неделя 1',
        meta: {
          thClassName: ordersPlanGroupThClassName,
        },
        columns: weekGroup(1, 'Неделя 1'),
      }),
      columnHelper.group({
        id: 'orders_plan_week_2',
        header: 'Неделя 2',
        meta: {
          thClassName: ordersPlanGroupThClassName,
        },
        columns: weekGroup(2, 'Неделя 2'),
      }),
      columnHelper.group({
        id: 'orders_plan_week_3',
        header: 'Неделя 3',
        meta: {
          thClassName: ordersPlanGroupThClassName,
        },
        columns: weekGroup(3, 'Неделя 3'),
      }),
      columnHelper.group({
        id: 'orders_plan_week_4',
        header: 'Неделя 4',
        meta: {
          thClassName: ordersPlanGroupThClassName,
        },
        columns: weekGroup(4, 'Неделя 4'),
      }),
      columnHelper.group({
        id: 'orders_plan_week_5',
        header: 'Неделя 5 (4 дня)',
        size: WIDTHS.XL3,
        meta: {
          thClassName: ordersPlanGroupThClassName,
        },
        columns: weekGroup(5, 'Неделя 5 (4 дня)'),
      }),
      columnHelper.group({
        id: 'orders_plan_month',
        header: 'Месяц',
        meta: {
          thClassName: ordersPlanGroupThWithRightBorder,
        },
        columns: [
          columnHelper.accessor('orders_sum', {
            id: 'orders_plan_month_sum',
            header: '0 ₽',
            size: WIDTHS.SM,
            enableSorting: false,
            meta: {
              thClassName: ordersPlanLeafThClassName,
              tdClassName: ordersPlanTdClassName,
            },
            cell: ({ getValue }) => (
              <span className="text-center block w-full">{formatCurrencyRub(getValue())}</span>
            ),
          }),
          columnHelper.accessor('orders_count', {
            id: 'orders_plan_month_count',
            header: '0',
            enableSorting: false,
            size: WIDTHS.XSM,
            meta: {
              thClassName: ordersPlanLeafThWithRightBorder,
              tdClassName: `${ordersPlanTdClassName} ${ordersPlanBorderRight}`,
            },
            cell: (ctx) => (
              <span className="text-center block w-full">{ctx.getValue() ?? '0'}</span>
            ),
          }),
        ],
      }),
    ],
  }),
];

const ordersPlanColumnIds = [
  'orders_plan_w1_sum',
  'orders_plan_w1_count',
  'orders_plan_w2_sum',
  'orders_plan_w2_count',
  'orders_plan_w3_sum',
  'orders_plan_w3_count',
  'orders_plan_w4_sum',
  'orders_plan_w4_count',
  'orders_plan_w5_sum',
  'orders_plan_w5_count',
  'orders_plan_month_sum',
  'orders_plan_month_count',
];

export const ordersPlanBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'orders_plan',
  section: {
    id: 'orders_plan',
    label: 'План по Заказам',
    barColor: 'var(--color-coral-light)',
    defaultExpanded: true,
    columnIds: ordersPlanColumnIds,
  },
  columns: ordersPlanBlockColumns as ColumnDef<MonthlyPlanningRow>[],
};

import type { ColumnDef } from '@tanstack/react-table';
import clsx from 'clsx';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper, SORT_ICON_COLUMN_WIDTH, WIDTHS } from '../utils';
import { CENTER_CELL_CLASS } from '../constants';
import {
  formatCurrencyRubNullable,
  formatFractionPercentNullable,
  formatNumber,
  formatValueOrDash,
} from '@/utils/format';

const commonThClassName = clsx(
  '!bg-peach !font-medium !font-sans',
  'border-b border-gray-300 leading-[120%] text-gray-900',
);
const revenuePlanThClassName = clsx(commonThClassName, '!text-center', 'leading-[120%]');
const revenuePlanTdClassName = clsx('flex items-center justify-center', 'bg-gray-100');

const revenuePlanBlockColumns = [
  columnHelper.group({
    id: 'revenue_prev_30_days',
    header: 'Предыдущие 30 дней',
    meta: {
      thClassName: clsx(
        revenuePlanThClassName,
        '!border-r-1 !border-r-gray-600 [&::before]:hidden',
      ),
    },
    columns: [
      columnHelper.accessor('daysInStock', {
        id: 'revenue_days_in_stock',
        header: 'Дней в\nналичии',
        size: WIDTHS.XSM + SORT_ICON_COLUMN_WIDTH,
        meta: {
          showSortIcon: true,
          thClassName: clsx(revenuePlanThClassName, '!border-b-1 !border-b-gray-600'),
          tdClassName: revenuePlanTdClassName,
          getExportValue: (cell) => {
            const raw = cell.getValue();
            return raw == null ? '' : String(raw);
          },
        },
        cell: ({ getValue }) => {
          const value = getValue();
          return (
            <span className={CENTER_CELL_CLASS}>
              {formatValueOrDash(value, (v) => formatNumber(v))}
            </span>
          );
        },
      }),
      columnHelper.group({
        id: 'revenue_orders_group',
        header: 'Заказы',
        size: WIDTHS.XL3 + SORT_ICON_COLUMN_WIDTH * 2,
        meta: {
          thClassName: clsx(revenuePlanThClassName, '[&::before]:hidden'),
        },
        columns: [
          columnHelper.accessor('checklistOrdersSum', {
            id: 'revenue_orders_sum',
            header: ({ table }) =>
              formatValueOrDash(table.options.meta?.totals?.checklistOrdersSum, (v) =>
                formatCurrencyRubNullable(v),
              ),
            size: 100 + SORT_ICON_COLUMN_WIDTH * 2,
            meta: {
              showSortIcon: true,
              thClassName: clsx(revenuePlanThClassName, '!border-b-1 !border-b-gray-600'),
              tdClassName: revenuePlanTdClassName,
              headerLabel: 'Сумма заказов',
              getExportValue: (cell) => {
                const raw = cell.getValue();
                return typeof raw === 'number' ? (formatCurrencyRubNullable(raw) ?? '') : '';
              },
            },
            cell: ({ getValue }) => (
              <span className={CENTER_CELL_CLASS}>
                {formatValueOrDash(getValue(), (v) => formatCurrencyRubNullable(v))}
              </span>
            ),
          }),
          columnHelper.accessor('checklistOrdersCount', {
            id: 'revenue_orders_count',
            header: ({ table }) => {
              const value = table.options.meta?.totals?.checklistOrdersCount;
              return formatValueOrDash(value, (v) => formatNumber(v));
            },
            size: WIDTHS.XSM + SORT_ICON_COLUMN_WIDTH,
            meta: {
              showSortIcon: true,
              thClassName: clsx(revenuePlanThClassName, '!border-b-1 !border-b-gray-600'),
              tdClassName: revenuePlanTdClassName,
              headerLabel: 'Кол-во заказов',
              getExportValue: (cell) => {
                const raw = cell.getValue();
                return raw == null ? '' : String(raw);
              },
            },
            cell: ({ getValue }) => {
              const value = getValue();
              return (
                <span className={CENTER_CELL_CLASS}>
                  {formatValueOrDash(value, (v) => formatNumber(v))}
                </span>
              );
            },
          }),
        ],
      }),
      columnHelper.group({
        id: 'revenue_buyouts_group',
        header: 'Выкупы',
        meta: {
          thClassName: revenuePlanThClassName,
        },
        size: WIDTHS.XL3 + SORT_ICON_COLUMN_WIDTH * 2,
        columns: [
          columnHelper.accessor('checklistBuyoutsSum', {
            id: 'revenue_buyouts_sum',
            header: ({ table }) =>
              formatValueOrDash(table.options.meta?.totals?.checklistBuyoutsSum, (v) =>
                formatCurrencyRubNullable(v),
              ),
            size: 100 + SORT_ICON_COLUMN_WIDTH * 2,
            meta: {
              showSortIcon: true,
              thClassName: clsx(revenuePlanThClassName, '!border-b-1 !border-b-gray-600'),
              tdClassName: revenuePlanTdClassName,
              headerLabel: 'Сумма выкупов',
              getExportValue: (cell) => {
                const raw = cell.getValue();
                return typeof raw === 'number' ? (formatCurrencyRubNullable(raw) ?? '') : '';
              },
            },
            cell: ({ getValue }) => (
              <span className={CENTER_CELL_CLASS}>
                {formatValueOrDash(getValue(), (v) => formatCurrencyRubNullable(v))}
              </span>
            ),
          }),
          columnHelper.accessor('checklistBuyoutsCount', {
            id: 'revenue_buyouts_count',
            header: ({ table }) => {
              const value = table.options.meta?.totals?.checklistBuyoutsCount;
              return formatValueOrDash(value, (v) => formatNumber(v));
            },
            size: WIDTHS.XSM + SORT_ICON_COLUMN_WIDTH,
            meta: {
              showSortIcon: true,
              thClassName: clsx(revenuePlanThClassName, '!border-b-1 !border-b-gray-600'),
              tdClassName: revenuePlanTdClassName,
              headerLabel: 'Кол-во выкупов',
              getExportValue: (cell) => {
                const raw = cell.getValue();
                return raw == null ? '' : String(raw);
              },
            },
            cell: ({ getValue }) => {
              const value = getValue();
              return (
                <span className={CENTER_CELL_CLASS}>
                  {formatValueOrDash(value, (v) => formatNumber(v))}
                </span>
              );
            },
          }),
        ],
      }),
      columnHelper.accessor('ordersExtPerc', {
        id: 'revenue_orders_ext_pct',
        header: '% заказов\nс внешки',
        size: 100 + SORT_ICON_COLUMN_WIDTH,
        meta: {
          showSortIcon: true,
          thClassName: clsx(revenuePlanThClassName, '!border-b-1 !border-b-gray-600'),
          tdClassName: revenuePlanTdClassName,
          getExportValue: (cell) => {
            const raw = cell.getValue();
            return typeof raw === 'number' ? (formatFractionPercentNullable(raw) ?? '') : '';
          },
        },
        cell: ({ getValue }) => (
          <span className={CENTER_CELL_CLASS}>
            {formatValueOrDash(getValue(), (v) => formatFractionPercentNullable(v))}
          </span>
        ),
      }),
      columnHelper.accessor('ordersWithoutExternal', {
        id: 'revenue_orders_without_external',
        header: 'Заказов\nбез внешки',
        size: 100 + SORT_ICON_COLUMN_WIDTH,
        meta: {
          showSortIcon: true,
          thClassName: clsx(
            revenuePlanThClassName,
            '!border-r-1 !border-r-gray-600 !border-b-1 !border-b-gray-600',
          ),
          tdClassName: clsx(revenuePlanTdClassName, '!border-r-1 !border-r-gray-600'),
          getExportValue: (cell) => {
            const raw = cell.getValue();
            return typeof raw === 'number' ? (formatCurrencyRubNullable(raw) ?? '') : '';
          },
        },
        cell: ({ getValue }) => (
          <span className={CENTER_CELL_CLASS}>
            {formatValueOrDash(getValue(), (v) => formatCurrencyRubNullable(v))}
          </span>
        ),
      }),
    ],
  }),
];

const revenuePlanColumnIds = [
  'revenue_days_in_stock',
  'revenue_orders_sum',
  'revenue_orders_count',
  'revenue_buyouts_sum',
  'revenue_buyouts_count',
  'revenue_orders_ext_pct',
  'revenue_orders_without_external',
];

export const revenuePlanBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'revenue_plan',
  section: {
    id: 'revenue_plan',
    label: 'План выручки',
    barColor: 'var(--color-peach)',
    defaultExpanded: true,
    barMarginLeft: 12,
    columnIds: revenuePlanColumnIds,
  },
  columns: revenuePlanBlockColumns as ColumnDef<MonthlyPlanningRow>[],
};

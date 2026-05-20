import type { ColumnDef, TableMeta } from '@tanstack/react-table';
import clsx from 'clsx';
import type { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import type { ChecklistSummary } from '@/app/checklist/[id]/model/checklist.types';
import { unwrapChecklistNumeric } from '@/app/checklist/[id]/model/unwrapChecklistNumeric';
import { createColorScale } from '@/shared/ui/table/cells/colorScale';
import type { ChecklistTableBlock } from '../types';
import { columnHelper } from '@/app/checklist/[id]/columns/utils';
import {
  formatCurrencyRub,
  formatCurrencyRubNullable,
  formatNumber,
  formatPercent,
  formatValueOrDash,
} from '@/utils/format';

const commonThClassName = clsx(
  '!bg-purple-100 !font-medium !font-sans',
  'border-b border-gray-300 leading-[120%] text-gray-900',
);
const dateOrderThClassName = clsx(commonThClassName, '!text-center', 'leading-[120%]');
const dateOrderTdClassName = clsx('flex items-center justify-center p-0! bg-white');
const WHITE_TO_GREEN_SCALE = createColorScale({
  colors: ['#FFFFFF', '#56BB8A'],
  breakpoints: [0, 1],
});
const WHITE_TO_RED_SCALE = createColorScale({
  colors: ['#FFFFFF', '#E67B73'],
  breakpoints: [0, 1],
});
const WHITE_TO_YELLOW_SCALE = createColorScale({
  colors: ['#FFFFFF', '#FFD666'],
  breakpoints: [0, 1],
});

const getNumericValue = (value: unknown): number | null => {
  const numericValue = unwrapChecklistNumeric(value);

  return numericValue ?? null;
};

const getMetricMinMax = (
  rows: ChecklistRow[],
  fieldName:
    | 'ordersBuyoutsCount'
    | 'ordersCountCanceled'
    | 'ordersCountReturned'
    | 'ordersFinalizationRate',
): { min: number | null; max: number | null } => {
  const values = rows.reduce<number[]>((acc, row) => {
    const value = getNumericValue(row[fieldName]);

    if (value !== null) acc.push(value);

    return acc;
  }, []);

  return {
    min: values.length ? Math.min(...values) : null,
    max: values.length ? Math.max(...values) : null,
  };
};

const getRangeColor = (
  value: number | null,
  min: number | null,
  max: number | null,
  scale: (value: number) => string,
): string | null => {
  if (value === null || min === null || max === null) return null;

  if (max <= min || value <= min) return '#FFFFFF';

  const normalized = (value - min) / (max - min);

  return scale(Math.max(0, Math.min(1, normalized)));
};

const getChecklistSummary = (tableMeta: unknown): ChecklistSummary | undefined =>
  (tableMeta as (TableMeta<ChecklistRow> & { checklistSummary?: ChecklistSummary }) | undefined)
    ?.checklistSummary;

const dateOrderColumns = [
  columnHelper.group({
    id: 'data_by_orders',
    header: 'Данные по заказам на дату заказа',
    meta: {
      thClassName: clsx(
        dateOrderThClassName,
        'border-r-1! border-r-gray-600! border-l-1! border-l-gray-300! border-b-1! border-b-gray-300! [&::before]:hidden',
      ),
    },
    columns: [
      columnHelper.group({
        id: 'orders_buyouts',
        header: 'Выкупы',
        size: 160,
        meta: {
          tooltipText:
            'Только выкупы, с учетом возвратов.\n' +
            '\n' +
            'WB у себя в отчете "Воронка продаж" в выкупах пишет общее количество выкупов, без учета возвратов',
          thClassName: clsx(
            dateOrderThClassName,
            '[&::before]:hidden border-r-1! border-r-gray-500!',
          ),
        },
        columns: [
          columnHelper.accessor('ordersBuyoutsSumRub', {
            id: 'orders_buyouts_sum_rub',
            header: ({ table }) =>
              formatCurrencyRub(getChecklistSummary(table.options.meta)?.ordersBuyoutsSumRub),
            size: 100,
            meta: {
              showSortIcon: false,
              thClassName: clsx(
                dateOrderThClassName,
                '!border-b-1 !border-b-gray-600 !border-l-1 !border-l-gray-300',
              ),
              tdClassName: clsx(dateOrderTdClassName, '!border-l-1 !border-l-gray-300'),
              headerLabel: 'Сумма выкупов',
              getExportValue: (cell) => {
                const raw = cell.getValue();

                return typeof raw === 'number' ? (formatCurrencyRubNullable(raw) ?? '') : '';
              },
            },
            cell: ({ getValue }) => (
              <div className="flex justify-center text-center items-center h-full w-full">
                {formatValueOrDash(getValue(), (v) => formatCurrencyRubNullable(v))}
              </div>
            ),
          }),
          columnHelper.accessor('ordersBuyoutsCount', {
            id: 'orders_buyouts_count',
            header: ({ table }) =>
              formatNumber(getChecklistSummary(table.options.meta)?.ordersBuyoutsCount ?? 0),
            size: 60,
            meta: {
              showSortIcon: false,
              thClassName: clsx(
                dateOrderThClassName,
                '!border-b-1 !border-b-gray-600 !border-r-1 !border-r-gray-500',
              ),
              tdClassName: clsx(dateOrderTdClassName, '!border-r-1 !border-r-gray-500'),
              headerLabel: 'Кол-во выкупов',
              getExportValue: (cell) => {
                const raw = cell.getValue();
                const value = getNumericValue(raw);

                return value === null ? '' : String(value);
              },
            },
            cell: ({ getValue, table }) => {
              const value = getNumericValue(getValue());
              const { min, max } = getMetricMinMax(table.options.data, 'ordersBuyoutsCount');
              const cellBackgroundColor = getRangeColor(value, min, max, WHITE_TO_GREEN_SCALE);

              return (
                <div
                  className="flex justify-center text-center items-center h-full w-full"
                  style={{ backgroundColor: cellBackgroundColor ?? undefined }}
                >
                  {formatValueOrDash(value, (v) => formatNumber(v))}
                </div>
              );
            },
          }),
        ],
      }),
      columnHelper.group({
        id: 'canceled',
        header: 'Отмены',
        size: 160,
        meta: {
          tooltipText:
            'Фактическая сумма и количество отмен на дату заказа по ценам до СПП, по которым с нами, как с селлерами, рассчитывается ВБ\n' +
            '\n' +
            'Отмены - это отказы от товара на пункте выдачи (ПВЗ), до выкупа товара',
          thClassName: clsx(
            dateOrderThClassName,
            '[&::before]:hidden border-r-1! border-r-gray-500!',
          ),
        },
        columns: [
          columnHelper.accessor('ordersSumRubCanceled', {
            id: 'orders_sum_rub_canceled',
            header: ({ table }) =>
              formatCurrencyRub(getChecklistSummary(table.options.meta)?.ordersSumRubCanceled),
            size: 100,
            meta: {
              showSortIcon: false,
              thClassName: clsx(dateOrderThClassName, '!border-b-1 !border-b-gray-600'),
              tdClassName: dateOrderTdClassName,
              headerLabel: 'Сумма отмен',
              getExportValue: (cell) => {
                const raw = cell.getValue();

                return typeof raw === 'number' ? (formatCurrencyRubNullable(raw) ?? '') : '';
              },
            },
            cell: ({ getValue }) => (
              <div className="flex justify-center text-center items-center h-full w-full">
                {formatValueOrDash(getValue(), (v) => formatCurrencyRubNullable(v))}
              </div>
            ),
          }),
          columnHelper.accessor('ordersCountCanceled', {
            id: 'orders_count_canceled',
            header: ({ table }) =>
              formatNumber(getChecklistSummary(table.options.meta)?.ordersCountCanceled ?? 0),
            size: 60,
            meta: {
              showSortIcon: false,
              thClassName: clsx(
                dateOrderThClassName,
                '!border-b-1 !border-b-gray-600 !border-r-1 !border-r-gray-500',
              ),
              tdClassName: clsx(dateOrderTdClassName, '!border-r-1 !border-r-gray-500'),
              headerLabel: 'Кол-во отмен',
              getExportValue: (cell) => {
                const raw = cell.getValue();
                const value = getNumericValue(raw);

                return value === null ? '' : String(value);
              },
            },
            cell: ({ getValue, table }) => {
              const value = getNumericValue(getValue());
              const { min, max } = getMetricMinMax(table.options.data, 'ordersCountCanceled');
              const cellBackgroundColor = getRangeColor(value, min, max, WHITE_TO_RED_SCALE);

              return (
                <div
                  className="flex justify-center text-center items-center h-full w-full"
                  style={{ backgroundColor: cellBackgroundColor ?? undefined }}
                >
                  {formatValueOrDash(value, (v) => formatNumber(v))}
                </div>
              );
            },
          }),
        ],
      }),
      columnHelper.group({
        id: 'returns',
        header: 'Возвраты',
        size: 160,
        meta: {
          tooltipText:
            'Фактическая сумма и количество возвратов на дату заказа по ценам до СПП, по которым с нами, как с селлерами, рассчитывается ВБ\n' +
            '\n' +
            'Возвраты - это отказы от товара, после его выкупа',
          thClassName: clsx(
            dateOrderThClassName,
            '[&::before]:hidden border-r-1! border-r-gray-500!',
          ),
        },
        columns: [
          columnHelper.accessor('ordersSumRubReturned', {
            id: 'orders_sum_rub_returned',
            header: ({ table }) =>
              formatCurrencyRub(getChecklistSummary(table.options.meta)?.ordersSumRubReturned),
            size: 100,
            meta: {
              showSortIcon: false,
              thClassName: clsx(dateOrderThClassName, '!border-b-1 !border-b-gray-600'),
              tdClassName: dateOrderTdClassName,
              headerLabel: 'Сумма возвратов',
              getExportValue: (cell) => {
                const raw = cell.getValue();

                return typeof raw === 'number' ? (formatCurrencyRubNullable(raw) ?? '') : '';
              },
            },
            cell: ({ getValue }) => (
              <div className="flex justify-center text-center items-center h-full w-full">
                {formatValueOrDash(getValue(), (v) => formatCurrencyRubNullable(v))}
              </div>
            ),
          }),
          columnHelper.accessor('ordersCountReturned', {
            id: 'orders_count_returned',
            header: ({ table }) =>
              formatNumber(getChecklistSummary(table.options.meta)?.ordersCountReturned ?? 0),
            size: 60,
            meta: {
              showSortIcon: false,
              thClassName: clsx(
                dateOrderThClassName,
                '!border-b-1 !border-b-gray-600 !border-r-1 !border-r-gray-500',
              ),
              tdClassName: clsx(dateOrderTdClassName, '!border-r-1 !border-r-gray-500'),
              headerLabel: 'Кол-во возвратов',
              getExportValue: (cell) => {
                const raw = cell.getValue();
                const value = getNumericValue(raw);

                return value === null ? '' : String(value);
              },
            },
            cell: ({ getValue, table }) => {
              const value = getNumericValue(getValue());
              const { min, max } = getMetricMinMax(table.options.data, 'ordersCountReturned');
              const cellBackgroundColor = getRangeColor(value, min, max, WHITE_TO_RED_SCALE);

              return (
                <div
                  className="flex justify-center text-center items-center h-full w-full"
                  style={{ backgroundColor: cellBackgroundColor ?? undefined }}
                >
                  {formatValueOrDash(value, (v) => formatNumber(v))}
                </div>
              );
            },
          }),
        ],
      }),
      columnHelper.accessor('ordersFinalizationRate', {
        id: 'orders_finalization_rate',
        header: 'Завершено',
        size: 96,
        meta: {
          tooltipText:
            '% завершения выкупа по всем заказам, за конкретный день.\n' +
            '\n' +
            'Например за день было 100 заказов.\n' +
            '50 шт выкупили\n' +
            '30 шт отменили\n' +
            '5 шт вернули\n' +
            '\n' +
            'Из 100 заказов осталось 15 незавершенных, то есть % завершения 85% по этому дню',
          showSortIcon: false,
          thClassName: clsx(
            dateOrderThClassName,
            '!border-r-1 !border-r-gray-600 !border-b-1 !border-b-gray-600',
          ),
          tdClassName: clsx(dateOrderTdClassName, '!border-r-1 !border-r-gray-600'),
          getExportValue: (cell) => {
            const raw = cell.getValue();
            const value = getNumericValue(raw);

            return value !== null ? (formatPercent(value) ?? '') : '';
          },
        },
        cell: ({ getValue, table }) => {
          const value = getNumericValue(getValue());
          const { min, max } = getMetricMinMax(table.options.data, 'ordersFinalizationRate');
          const cellBackgroundColor = getRangeColor(value, min, max, WHITE_TO_YELLOW_SCALE);

          return (
            <div
              className="flex justify-center text-center items-center h-full w-full"
              style={{ backgroundColor: cellBackgroundColor ?? undefined }}
            >
              {formatValueOrDash(value, (v) => formatPercent(v))}
            </div>
          );
        },
      }),
    ],
  }),
];

const dateOrderColumnIds = [
  'orders_buyouts_sum_rub',
  'orders_buyouts_count',
  'orders_sum_rub_canceled',
  'orders_count_canceled',
  'orders_sum_rub_returned',
  'orders_count_returned',
  'orders_finalization_rate',
];

export const dateOrderBlock: ChecklistTableBlock<ChecklistRow> = {
  id: 'date_order',
  section: {
    id: 'date_of_order',
    label: 'На дату заказа',
    barColor: 'var(--color-purple-100)',
    defaultExpanded: true,
    barMarginLeft: 0,
    barHeaderHeight: 105,
    columnIds: dateOrderColumnIds,
  },
  columns: dateOrderColumns as ColumnDef<ChecklistRow>[],
};

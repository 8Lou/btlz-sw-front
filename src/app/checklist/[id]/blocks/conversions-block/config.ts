import {
  buildConversionOrdersSubgroupMetrics,
  buildConversionSubgroupMetrics,
} from '@/app/checklist/[id]/blocks/conversions-block/conversionSubgroupMetrics';
import type { ConversionMetricColumnConfig } from '@/app/checklist/[id]/blocks/conversions-block/conversionTypes';
import { unwrapChecklistNumeric } from '@/app/checklist/[id]/model/unwrapChecklistNumeric';

// TODO: уточнить условное форматирование для ячейки итогов (summary) в шапке колонки % (`conversions_deferred_percent`)
export const CONVERSIONS_DEFERRED_METRIC_COLUMNS: ConversionMetricColumnConfig[] =
  buildConversionSubgroupMetrics({
    groupLabel: 'Отложенные',
    moneyColumnHeader: 'Сумма',
    piecesCountColumn: {
      id: 'conversions_deferred_qty',
      rowValue: (row) => unwrapChecklistNumeric(row.conversionsDeferredCount),
      metricRaw: (row) => row.conversionsDeferredCount,
      summaryValue: (s) => unwrapChecklistNumeric(s?.conversionsDeferredCount),
    },
    moneyRubColumn: {
      id: 'conversions_deferred_sum',
      rowValue: (row) => unwrapChecklistNumeric(row.conversionsDeferredSum),
      metricRaw: (row) => row.conversionsDeferredSum,
      summaryValue: (s) => unwrapChecklistNumeric(s?.conversionsDeferredSum),
    },
    shareFractionColumn: {
      id: 'conversions_deferred_percent',
      rowValue: (row) => unwrapChecklistNumeric(row.conversionsDeferredPercent),
      metricRaw: (row) => row.conversionsDeferredPercent,
      summaryValue: (s) => unwrapChecklistNumeric(s?.conversionsDeferredPercent),
    },
  });

export const CONVERSIONS_BASKET_METRIC_COLUMNS: ConversionMetricColumnConfig[] =
  buildConversionSubgroupMetrics({
    groupLabel: 'Корзин',
    moneyColumnHeader: 'Цена',
    piecesCountColumn: {
      id: 'conversions_basket_addToCartCount',
      rowValue: (row) => unwrapChecklistNumeric(row.addToCartCount),
      metricRaw: (row) => row.addToCartCount,
      summaryValue: (s) => unwrapChecklistNumeric(s?.addToCartCount),
    },
    moneyRubColumn: {
      id: 'conversions_basket_cardPrice',
      rowValue: (row) => unwrapChecklistNumeric(row.cardPrice),
      metricRaw: (row) => row.cardPrice,
      summaryValue: (s) => unwrapChecklistNumeric(s?.cardPrice),
    },
    shareFractionColumn: {
      id: 'conversions_basket_addToCartConversion',
      rowValue: (row) => unwrapChecklistNumeric(row.addToCartConversion),
      metricRaw: (row) => row.addToCartConversion,
      summaryValue: (s) => unwrapChecklistNumeric(s?.addToCartConversion),
    },
  });

export const CONVERSIONS_ORDERS_METRIC_COLUMNS: ConversionMetricColumnConfig[] =
  buildConversionOrdersSubgroupMetrics({
    groupLabel: 'Заказов',
    ordersSumColumn: {
      id: 'conversions_orders_sum',
      rowValue: (row) => unwrapChecklistNumeric(row.ordersSumRub),
      metricRaw: (row) => row.ordersSumRub,
      summaryValue: (s) => unwrapChecklistNumeric(s?.ordersSumRub),
    },
    ordersCountColumn: {
      id: 'conversions_orders_count',
      rowValue: (row) => unwrapChecklistNumeric(row.ordersCount),
      metricRaw: (row) => row.ordersCount,
      summaryValue: (s) => unwrapChecklistNumeric(s?.ordersCount),
    },
    orderPriceColumn: {
      id: 'conversions_orders_order_price',
      rowValue: (row) => unwrapChecklistNumeric(row.orderPrice),
      metricRaw: (row) => row.orderPrice,
      summaryValue: (s) => unwrapChecklistNumeric(s?.orderPrice),
    },
    cartToOrderConversionColumn: {
      id: 'conversions_orders_cart_to_order_conversion',
      rowValue: (row) => unwrapChecklistNumeric(row.cartToOrderConversion),
      metricRaw: (row) => row.cartToOrderConversion,
      summaryValue: (s) => unwrapChecklistNumeric(s?.cartToOrderConversion),
    },
  });

export const CONVERSIONS_SECTION_LEAF_COLUMN_IDS = [
  ...CONVERSIONS_DEFERRED_METRIC_COLUMNS.map((c) => c.id),
  ...CONVERSIONS_BASKET_METRIC_COLUMNS.map((c) => c.id),
  ...CONVERSIONS_ORDERS_METRIC_COLUMNS.map((c) => c.id),
];

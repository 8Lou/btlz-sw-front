import {
  buildConversionOrdersSubgroupMetrics,
  buildConversionSubgroupMetrics,
} from '@/app/checklist/[id]/blocks/conversions-block/conversionSubgroupMetrics';
import type { ConversionMetricColumnConfig } from '@/app/checklist/[id]/blocks/conversions-block/conversionTypes';

// TODO: уточнить условное форматирование для ячейки итогов (summary) в шапке колонки % (`conversions_deferred_percent`)
export const CONVERSIONS_DEFERRED_METRIC_COLUMNS: ConversionMetricColumnConfig[] =
  buildConversionSubgroupMetrics({
    groupLabel: 'Отложенные',
    moneyColumnHeader: 'Сумма',
    piecesCountColumn: {
      id: 'conversions_deferred_qty',
      rowValue: (row) => row.conversionsDeferredCount,
      summaryValue: (s) => s?.conversionsDeferredCount,
    },
    moneyRubColumn: {
      id: 'conversions_deferred_sum',
      rowValue: (row) => row.conversionsDeferredSum,
      summaryValue: (s) => s?.conversionsDeferredSum,
    },
    shareFractionColumn: {
      id: 'conversions_deferred_percent',
      rowValue: (row) => row.conversionsDeferredPercent,
      summaryValue: (s) => s?.conversionsDeferredPercent,
    },
  });

export const CONVERSIONS_BASKET_METRIC_COLUMNS: ConversionMetricColumnConfig[] =
  buildConversionSubgroupMetrics({
    groupLabel: 'Корзин',
    moneyColumnHeader: 'Цена',
    piecesCountColumn: {
      id: 'conversions_basket_addToCartCount',
      rowValue: (row) => row.addToCartCount,
      summaryValue: (s) => s?.addToCartCount,
    },
    moneyRubColumn: {
      id: 'conversions_basket_cardPrice',
      rowValue: (row) => row.cardPrice,
      summaryValue: (s) => s?.cardPrice,
    },
    shareFractionColumn: {
      id: 'conversions_basket_addToCartConversion',
      rowValue: (row) => row.addToCartConversion,
      summaryValue: (s) => s?.addToCartConversion,
    },
  });

export const CONVERSIONS_ORDERS_METRIC_COLUMNS: ConversionMetricColumnConfig[] =
  buildConversionOrdersSubgroupMetrics({
    groupLabel: 'Заказов',
    ordersSumColumn: {
      id: 'conversions_orders_sum',
      rowValue: (row) => row.ordersSumRub,
      summaryValue: (s) => s?.ordersSumRub,
    },
    ordersCountColumn: {
      id: 'conversions_orders_count',
      rowValue: (row) => row.ordersCount,
      summaryValue: (s) => s?.ordersCount,
    },
    orderPriceColumn: {
      id: 'conversions_orders_order_price',
      rowValue: (row) => row.orderPrice,
      summaryValue: (s) => s?.orderPrice,
    },
    cartToOrderConversionColumn: {
      id: 'conversions_orders_cart_to_order_conversion',
      rowValue: (row) => row.cartToOrderConversion,
      summaryValue: (s) => s?.cartToOrderConversion,
    },
  });

export const CONVERSIONS_SECTION_LEAF_COLUMN_IDS = [
  ...CONVERSIONS_DEFERRED_METRIC_COLUMNS.map((c) => c.id),
  ...CONVERSIONS_BASKET_METRIC_COLUMNS.map((c) => c.id),
  ...CONVERSIONS_ORDERS_METRIC_COLUMNS.map((c) => c.id),
];

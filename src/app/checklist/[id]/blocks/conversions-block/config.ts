import {
  buildConversionGiveawaysSubgroupMetrics,
  buildConversionOrdersSubgroupMetrics,
  buildConversionSubgroupMetrics,
  buildConversionSumCountSubgroupMetrics,
} from '@/app/checklist/[id]/blocks/conversions-block/conversionSubgroupMetrics';
import type { ConversionMetricColumnConfig } from '@/app/checklist/[id]/blocks/conversions-block/conversionTypes';
import { CONVERSION_RULES_QTY_COUNT_NEGATIVE } from '@/app/checklist/[id]/blocks/conversions-block/conversionFormatPresets';
import { unwrapChecklistNumeric } from '@/app/checklist/[id]/model/unwrapChecklistNumeric';

export const CONVERSIONS_CARD_CR_COLUMN_ID = 'conversions_card_click_to_order';

// TODO: уточнить условное форматирование для ячейки итогов (summary) в шапке колонки % (`conversions_deferred_percent`)
export const CONVERSIONS_DEFERRED_METRIC_COLUMNS: ConversionMetricColumnConfig[] =
  buildConversionSubgroupMetrics({
    groupLabel: 'Отложенные',
    qtyTooltipEntityLabel: 'заказов',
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
    qtyTooltipEntityLabel: 'корзин',
    moneyColumnHeader: 'Цена',
    moneyRubTooltip: 'Цена корзины за каждый день',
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
    qtyTooltipEntityLabel: 'заказов',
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

export const CONVERSIONS_PROMO_METRIC_COLUMNS: ConversionMetricColumnConfig[] =
  buildConversionGiveawaysSubgroupMetrics({
    groupLabel: 'Раздачи',
    qtyTooltipEntityLabel: 'корзин',
    sumColumn: {
      id: 'conversions_promo_sum',
      rowValue: (row) => unwrapChecklistNumeric(row.promoSum),
      metricRaw: (row) => row.promoSum,
      summaryValue: (s) => unwrapChecklistNumeric(s?.promoSum),
    },
    countColumn: {
      id: 'conversions_promo_count',
      rowValue: (row) => unwrapChecklistNumeric(row.promoCount),
      metricRaw: (row) => row.promoCount,
      summaryValue: (s) => unwrapChecklistNumeric(s?.promoCount),
    },
    costColumn: {
      id: 'conversions_promo_total_cost',
      rowValue: (row) => unwrapChecklistNumeric(row.promoTotalCost),
      metricRaw: (row) => row.promoTotalCost,
      summaryValue: (s) => unwrapChecklistNumeric(s?.promoTotalCost),
    },
  });

export const CONVERSIONS_BUYOUTS_METRIC_COLUMNS: ConversionMetricColumnConfig[] =
  buildConversionSumCountSubgroupMetrics({
    groupLabel: 'Выкупы',
    qtyTooltipEntityLabel: 'выкупов',
    sumColumn: {
      id: 'conversions_buyouts_sum',
      rowValue: (row) => unwrapChecklistNumeric(row.ordersBuyoutsSumRubFact),
      metricRaw: (row) => row.ordersBuyoutsSumRubFact,
      summaryValue: (s) => unwrapChecklistNumeric(s?.ordersBuyoutsSumRubFact),
    },
    countColumn: {
      id: 'conversions_buyouts_count',
      rowValue: (row) => unwrapChecklistNumeric(row.ordersBuyoutsCountFact),
      metricRaw: (row) => row.ordersBuyoutsCountFact,
      summaryValue: (s) => unwrapChecklistNumeric(s?.ordersBuyoutsCountFact),
    },
  });

export const CONVERSIONS_CANCELED_METRIC_COLUMNS: ConversionMetricColumnConfig[] =
  buildConversionSumCountSubgroupMetrics({
    groupLabel: 'Отмены',
    qtyTooltipEntityLabel: 'отмен',
    sumColumn: {
      id: 'conversions_canceled_sum',
      rowValue: (row) => unwrapChecklistNumeric(row.ordersSumRubCanceledFact),
      metricRaw: (row) => row.ordersSumRubCanceledFact,
      summaryValue: (s) => unwrapChecklistNumeric(s?.ordersSumRubCanceledFact),
    },
    countColumn: {
      id: 'conversions_canceled_count',
      rowValue: (row) => unwrapChecklistNumeric(row.ordersCountCanceledFact),
      metricRaw: (row) => row.ordersCountCanceledFact,
      summaryValue: (s) => unwrapChecklistNumeric(s?.ordersCountCanceledFact),
    },
    countConditionalFormatting: CONVERSION_RULES_QTY_COUNT_NEGATIVE,
  });

export const CONVERSIONS_RETURNED_METRIC_COLUMNS: ConversionMetricColumnConfig[] =
  buildConversionSumCountSubgroupMetrics({
    groupLabel: 'Возвраты',
    qtyTooltipEntityLabel: 'возвратов',
    sumColumn: {
      id: 'conversions_returned_sum',
      rowValue: (row) => unwrapChecklistNumeric(row.ordersSumRubReturnedFact),
      metricRaw: (row) => row.ordersSumRubReturnedFact,
      summaryValue: (s) => unwrapChecklistNumeric(s?.ordersSumRubReturnedFact),
    },
    countColumn: {
      id: 'conversions_returned_count',
      rowValue: (row) => unwrapChecklistNumeric(row.ordersCountReturnedFact),
      metricRaw: (row) => row.ordersCountReturnedFact,
      summaryValue: (s) => unwrapChecklistNumeric(s?.ordersCountReturnedFact),
    },
    countConditionalFormatting: CONVERSION_RULES_QTY_COUNT_NEGATIVE,
  });

export const CONVERSIONS_SECTION_LEAF_COLUMN_IDS = [
  ...CONVERSIONS_DEFERRED_METRIC_COLUMNS.map((c) => c.id),
  ...CONVERSIONS_BASKET_METRIC_COLUMNS.map((c) => c.id),
  ...CONVERSIONS_ORDERS_METRIC_COLUMNS.map((c) => c.id),
  ...CONVERSIONS_PROMO_METRIC_COLUMNS.map((c) => c.id),
  CONVERSIONS_CARD_CR_COLUMN_ID,
  ...CONVERSIONS_BUYOUTS_METRIC_COLUMNS.map((c) => c.id),
  ...CONVERSIONS_CANCELED_METRIC_COLUMNS.map((c) => c.id),
  ...CONVERSIONS_RETURNED_METRIC_COLUMNS.map((c) => c.id),
];

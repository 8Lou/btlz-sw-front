import type { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import type { ChecklistSummary } from '@/app/checklist/[id]/model/checklist.types';
import type {
  ConversionFormatRule,
  ConversionMetricColumnConfig,
} from '@/app/checklist/[id]/blocks/conversions-block/conversionTypes';
import { CONVERSION_COLUMN_PRICE_TOOLTIP } from '@/app/checklist/[id]/blocks/conversions-block/conversionHeaderBadgeTooltips';
import {
  CONVERSION_RULES_PERCENT_GTE_02,
  CONVERSION_RULES_QTY_COUNT,
  CONVERSION_RULES_SUM_PERCENTILE_70,
} from '@/app/checklist/[id]/blocks/conversions-block/conversionFormatPresets';

export type ConversionSubgroupColumnBinding = {
  id: string;
  rowValue: (row: ChecklistRow) => unknown;
  metricRaw?: (row: ChecklistRow) => unknown;
  summaryValue: (summary: ChecklistSummary | undefined) => unknown;
};
export interface ConversionOrdersSubgroupParams {
  groupLabel: string;
  qtyTooltipEntityLabel: string;
  ordersSumColumn: ConversionSubgroupColumnBinding;
  ordersCountColumn: ConversionSubgroupColumnBinding;
  orderPriceColumn: ConversionSubgroupColumnBinding;
  cartToOrderConversionColumn: ConversionSubgroupColumnBinding;
}

export function formatConversionsPiecesCountTooltip(entityLabel: string): string {
  return `Количество раздач по дням. Количество загружается из раздела Раздачи. ${entityLabel}`;
}

type BuildConversionsPiecesCountMetricColumnParams = {
  qtyTooltipEntityLabel: string;
  piecesCountColumn: ConversionSubgroupColumnBinding;
  conditionalFormatting?: ConversionFormatRule[];
};

function buildConversionsPiecesCountMetricColumn({
  qtyTooltipEntityLabel,
  piecesCountColumn,
  conditionalFormatting = CONVERSION_RULES_QTY_COUNT,
}: BuildConversionsPiecesCountMetricColumnParams): ConversionMetricColumnConfig {
  return {
    id: piecesCountColumn.id,
    headerLabel: 'Шт.',
    tooltip: formatConversionsPiecesCountTooltip(qtyTooltipEntityLabel),
    rowValue: piecesCountColumn.rowValue,
    metricRaw: piecesCountColumn.metricRaw,
    summaryValue: piecesCountColumn.summaryValue,
    format: 'integer',
    size: 60,
    numericRangeExcludeZero: true,
    conditionalFormatting,
  };
}

type ConversionsMoneyColumnHeader = 'Сумма' | 'Цена' | 'Затраты';

type BuildConversionsMoneyRubMetricColumnParams = {
  headerLabel: ConversionsMoneyColumnHeader;
  moneyRubColumn: ConversionSubgroupColumnBinding;
  gradientScalePercentile?: number;
  tooltip?: string;
};

function buildConversionsMoneyRubMetricColumn({
  headerLabel,
  moneyRubColumn,
  gradientScalePercentile: gradientScalePercentileRaw,
  tooltip,
}: BuildConversionsMoneyRubMetricColumnParams): ConversionMetricColumnConfig {
  const gradientScalePercentile = gradientScalePercentileRaw ?? 70;

  return {
    id: moneyRubColumn.id,
    headerLabel,
    ...(tooltip != null && tooltip !== '' ? { tooltip } : {}),
    rowValue: moneyRubColumn.rowValue,
    metricRaw: moneyRubColumn.metricRaw,
    summaryValue: moneyRubColumn.summaryValue,
    format: 'currency',
    size: 80,
    gradientScalePercentile,
    conditionalFormatting: CONVERSION_RULES_SUM_PERCENTILE_70,
  };
}

type BuildPiecesMoneyShareMetricColumnsParams = {
  qtyTooltipEntityLabel: string;
  moneyColumnHeader: 'Сумма' | 'Цена';
  piecesCountColumn: ConversionSubgroupColumnBinding;
  moneyRubColumn: ConversionSubgroupColumnBinding;
  shareFractionColumn: ConversionSubgroupColumnBinding;
  moneyGradientScalePercentile?: number;
  moneyRubTooltip?: string;
};

function buildPiecesMoneyShareMetricColumns({
  qtyTooltipEntityLabel,
  moneyColumnHeader,
  piecesCountColumn,
  moneyRubColumn,
  shareFractionColumn,
  moneyGradientScalePercentile,
  moneyRubTooltip,
}: BuildPiecesMoneyShareMetricColumnsParams): ConversionMetricColumnConfig[] {
  return [
    buildConversionsPiecesCountMetricColumn({ qtyTooltipEntityLabel, piecesCountColumn }),
    buildConversionsMoneyRubMetricColumn({
      headerLabel: moneyColumnHeader,
      moneyRubColumn,
      gradientScalePercentile: moneyGradientScalePercentile,
      tooltip: moneyRubTooltip,
    }),
    {
      id: shareFractionColumn.id,
      headerLabel: '%',
      tooltip: 'Конверсия из корзины в заказ, по дням',
      rowValue: shareFractionColumn.rowValue,
      metricRaw: shareFractionColumn.metricRaw,
      summaryValue: shareFractionColumn.summaryValue,
      format: 'fractionPercent',
      size: 80,
      conditionalFormatting: CONVERSION_RULES_PERCENT_GTE_02,
    },
  ];
}

export interface ConversionSubgroupMetricsParams {
  groupLabel: string;
  qtyTooltipEntityLabel: string;
  moneyColumnHeader: 'Сумма' | 'Цена';
  /** Тултип денежной колонки в ряду «Шт. / сумма|цена / %». Без поля — подсказки нет. */
  moneyRubTooltip?: string;
  piecesCountColumn: ConversionSubgroupColumnBinding;
  moneyRubColumn: ConversionSubgroupColumnBinding;
  shareFractionColumn: ConversionSubgroupColumnBinding;
}

export function buildConversionSubgroupMetrics(
  params: ConversionSubgroupMetricsParams,
): ConversionMetricColumnConfig[] {
  const {
    qtyTooltipEntityLabel,
    moneyColumnHeader,
    moneyRubTooltip,
    piecesCountColumn,
    moneyRubColumn,
    shareFractionColumn,
  } = params;

  return buildPiecesMoneyShareMetricColumns({
    qtyTooltipEntityLabel,
    moneyColumnHeader,
    piecesCountColumn,
    moneyRubColumn,
    shareFractionColumn,
    moneyRubTooltip,
  });
}

export interface ConversionSumCountSubgroupParams {
  groupLabel: string;
  qtyTooltipEntityLabel: string;
  sumColumn: ConversionSubgroupColumnBinding;
  countColumn: ConversionSubgroupColumnBinding;
  countConditionalFormatting?: ConversionFormatRule[];
}

export function buildConversionSumCountSubgroupMetrics(
  params: ConversionSumCountSubgroupParams,
): ConversionMetricColumnConfig[] {
  const { qtyTooltipEntityLabel, sumColumn, countColumn, countConditionalFormatting } = params;

  return [
    {
      id: sumColumn.id,
      headerLabel: 'Сумма',
      rowValue: sumColumn.rowValue,
      metricRaw: sumColumn.metricRaw,
      summaryValue: sumColumn.summaryValue,
      format: 'currency',
      size: 100,
    },
    buildConversionsPiecesCountMetricColumn({
      qtyTooltipEntityLabel,
      piecesCountColumn: countColumn,
      conditionalFormatting: countConditionalFormatting ?? CONVERSION_RULES_QTY_COUNT,
    }),
  ];
}

export interface ConversionGiveawaysSubgroupParams {
  groupLabel: string;
  qtyTooltipEntityLabel: string;
  sumColumn: ConversionSubgroupColumnBinding;
  countColumn: ConversionSubgroupColumnBinding;
  costColumn: ConversionSubgroupColumnBinding;
}

export function buildConversionGiveawaysSubgroupMetrics(
  params: ConversionGiveawaysSubgroupParams,
): ConversionMetricColumnConfig[] {
  const { qtyTooltipEntityLabel, sumColumn, countColumn, costColumn } = params;

  return [
    {
      id: sumColumn.id,
      headerLabel: 'Сумма',
      rowValue: sumColumn.rowValue,
      metricRaw: sumColumn.metricRaw,
      summaryValue: sumColumn.summaryValue,
      format: 'currency',
      size: 100,
    },
    buildConversionsPiecesCountMetricColumn({
      qtyTooltipEntityLabel,
      piecesCountColumn: countColumn,
    }),
    buildConversionsMoneyRubMetricColumn({ headerLabel: 'Затраты', moneyRubColumn: costColumn }),
  ];
}

export function buildConversionOrdersSubgroupMetrics(
  params: ConversionOrdersSubgroupParams,
): ConversionMetricColumnConfig[] {
  const {
    qtyTooltipEntityLabel,
    ordersSumColumn,
    ordersCountColumn,
    orderPriceColumn,
    cartToOrderConversionColumn,
  } = params;

  return [
    {
      id: ordersSumColumn.id,
      headerLabel: 'Сумма',
      rowValue: ordersSumColumn.rowValue,
      metricRaw: ordersSumColumn.metricRaw,
      summaryValue: ordersSumColumn.summaryValue,
      format: 'currency',
      size: 100,
    },
    ...buildPiecesMoneyShareMetricColumns({
      qtyTooltipEntityLabel,
      moneyColumnHeader: 'Цена',
      piecesCountColumn: ordersCountColumn,
      moneyRubColumn: orderPriceColumn,
      shareFractionColumn: cartToOrderConversionColumn,
      moneyGradientScalePercentile: 50,
      moneyRubTooltip: CONVERSION_COLUMN_PRICE_TOOLTIP,
    }),
  ];
}

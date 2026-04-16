import type { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import type { ChecklistSummary } from '@/app/checklist/[id]/model/checklist.types';
import type { ConversionMetricColumnConfig } from '@/app/checklist/[id]/blocks/conversions-block/conversionTypes';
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
  ordersSumColumn: ConversionSubgroupColumnBinding;
  ordersCountColumn: ConversionSubgroupColumnBinding;
  orderPriceColumn: ConversionSubgroupColumnBinding;
  cartToOrderConversionColumn: ConversionSubgroupColumnBinding;
}
function buildPiecesMoneyShareMetricColumns(
  groupLabel: string,
  moneyColumnHeader: 'Сумма' | 'Цена',
  piecesCountColumn: ConversionSubgroupColumnBinding,
  moneyRubColumn: ConversionSubgroupColumnBinding,
  shareFractionColumn: ConversionSubgroupColumnBinding,
): ConversionMetricColumnConfig[] {
  const moneyColumnTooltip =
    moneyColumnHeader === 'Цена' ? `${groupLabel}: цена, ₽` : `${groupLabel}: сумма, ₽`;

  return [
    {
      id: piecesCountColumn.id,
      headerLabel: 'Шт.',
      tooltip: `${groupLabel}: количество, шт.`,
      rowValue: piecesCountColumn.rowValue,
      metricRaw: piecesCountColumn.metricRaw,
      summaryValue: piecesCountColumn.summaryValue,
      format: 'integer',
      size: 88,
      numericRangeExcludeZero: true,
      conditionalFormatting: CONVERSION_RULES_QTY_COUNT,
    },
    {
      id: moneyRubColumn.id,
      headerLabel: moneyColumnHeader,
      tooltip: moneyColumnTooltip,
      rowValue: moneyRubColumn.rowValue,
      metricRaw: moneyRubColumn.metricRaw,
      summaryValue: moneyRubColumn.summaryValue,
      format: 'currency',
      size: 100,
      gradientScalePercentile: 70,
      conditionalFormatting: CONVERSION_RULES_SUM_PERCENTILE_70,
    },
    {
      id: shareFractionColumn.id,
      headerLabel: '%',
      tooltip: `${groupLabel}: доля (0–1 в данных, в UI — проценты)`,
      rowValue: shareFractionColumn.rowValue,
      metricRaw: shareFractionColumn.metricRaw,
      summaryValue: shareFractionColumn.summaryValue,
      format: 'fractionPercent',
      size: 88,
      conditionalFormatting: CONVERSION_RULES_PERCENT_GTE_02,
    },
  ];
}

export interface ConversionSubgroupMetricsParams {
  groupLabel: string;
  moneyColumnHeader: 'Сумма' | 'Цена';
  piecesCountColumn: ConversionSubgroupColumnBinding;
  moneyRubColumn: ConversionSubgroupColumnBinding;
  shareFractionColumn: ConversionSubgroupColumnBinding;
}

export function buildConversionSubgroupMetrics(
  params: ConversionSubgroupMetricsParams,
): ConversionMetricColumnConfig[] {
  const { groupLabel, moneyColumnHeader, piecesCountColumn, moneyRubColumn, shareFractionColumn } =
    params;

  return buildPiecesMoneyShareMetricColumns(
    groupLabel,
    moneyColumnHeader,
    piecesCountColumn,
    moneyRubColumn,
    shareFractionColumn,
  );
}

export function buildConversionOrdersSubgroupMetrics(
  params: ConversionOrdersSubgroupParams,
): ConversionMetricColumnConfig[] {
  const {
    groupLabel,
    ordersSumColumn,
    ordersCountColumn,
    orderPriceColumn,
    cartToOrderConversionColumn,
  } = params;

  return [
    {
      id: ordersSumColumn.id,
      headerLabel: 'Сумма',
      tooltip: `${groupLabel}: сумма, ₽`,
      rowValue: ordersSumColumn.rowValue,
      metricRaw: ordersSumColumn.metricRaw,
      summaryValue: ordersSumColumn.summaryValue,
      format: 'currency',
      size: 100,
    },
    ...buildPiecesMoneyShareMetricColumns(
      groupLabel,
      'Цена',
      ordersCountColumn,
      orderPriceColumn,
      cartToOrderConversionColumn,
    ),
  ];
}

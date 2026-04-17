import type { CSSProperties } from 'react';
import type { TableMeta } from '@tanstack/react-table';
import type { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import type { ChecklistSummary } from '@/app/checklist/[id]/model/checklist.types';

export type ConversionMetricFormat = 'integer' | 'currency' | 'fractionPercent';

export interface ConversionFormatContext {
  columnId: string;
  raw: unknown;
  gradientRatio: number | null;
  row: ChecklistRow;
  summary: ChecklistSummary | undefined;
  tableMeta: TableMeta<ChecklistRow> | undefined;
  columnValueMin: number | null;
  columnValueMax: number | null;
  columnGradientScaleUpper: number | null;
}

export interface ConversionFormatRule {
  when: (ctx: ConversionFormatContext) => boolean;
  cellClassName?: string;
  style?: CSSProperties;
  getStyle?: (ctx: ConversionFormatContext) => CSSProperties | undefined;
}

export interface ConversionMetricColumnConfig {
  id: string;
  headerLabel: string;
  tooltip?: string;
  rowValue: (row: ChecklistRow) => unknown;
  metricRaw?: (row: ChecklistRow) => unknown;
  summaryValue: (summary: ChecklistSummary | undefined) => unknown;
  format: ConversionMetricFormat;
  size?: number;
  numericRangeExcludeZero?: boolean;
  gradientScalePercentile?: number;
  conditionalFormatting?: ConversionFormatRule[];
}

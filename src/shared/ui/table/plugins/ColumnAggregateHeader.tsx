'use client';

import {
  formatCurrencyRub,
  formatFractionPercent,
  formatNumber,
  formatSignedFractionPercentDelta,
  formatSignedPercentDelta,
} from '@/utils/format';

export type AggregateHeaderFormat =
  | 'currency'
  | 'number'
  | 'fractionPercent'
  | 'signedPercentDelta'
  | 'signedFractionPercentDelta';

export interface ColumnAggregateHeaderProps<TRow> {
  rows: TRow[];
  accessor: keyof TRow;
  format: AggregateHeaderFormat;
  value?: number | null;
  hasProvidedValue?: boolean;
  fractionDigits?: number;
  className?: string;
}

const PERCENT_FORMATS: readonly AggregateHeaderFormat[] = [
  'fractionPercent',
  'signedPercentDelta',
  'signedFractionPercentDelta',
];

const FORMAT_FNS: Record<
  AggregateHeaderFormat,
  (value: number, fractionDigits?: number) => string
> = {
  currency: (v) => formatCurrencyRub(v),
  number: (v, fd) => formatNumber(v, fd ?? 0),
  fractionPercent: (v, fd) => formatFractionPercent(v, fd ?? 2),
  signedPercentDelta: (v, fd) => formatSignedPercentDelta(v, fd ?? 2),
  signedFractionPercentDelta: (v, fd) => formatSignedFractionPercentDelta(v, fd ?? 1),
};

interface GetAggregateValueParams<TRow> {
  rows: TRow[];
  accessor: keyof TRow;
  format: AggregateHeaderFormat;
  value?: number | null;
  hasProvidedValue: boolean;
}

function sumValues<TRow>(rows: TRow[], accessor: keyof TRow): number {
  return rows.reduce((sum, row) => {
    const v = row[accessor];
    const n = typeof v === 'number' && Number.isFinite(v) ? v : 0;

    return sum + n;
  }, 0);
}

function averageValues<TRow>(rows: TRow[], accessor: keyof TRow): number {
  let total = 0;
  let count = 0;

  for (const row of rows) {
    const v = row[accessor];

    if (typeof v === 'number' && Number.isFinite(v)) {
      total += v;
      count += 1;
    }
  }

  return count > 0 ? total / count : 0;
}

function normalizeProvidedValue(value: number | null | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

function getAggregateValue<TRow>({
  rows,
  accessor,
  format,
  value,
  hasProvidedValue,
}: GetAggregateValueParams<TRow>): number {
  if (hasProvidedValue) {
    return normalizeProvidedValue(value);
  }

  return PERCENT_FORMATS.includes(format)
    ? averageValues(rows, accessor)
    : sumValues(rows, accessor);
}

export function ColumnAggregateHeader<TRow>({
  rows,
  accessor,
  format,
  value,
  hasProvidedValue = false,
  fractionDigits,
  className,
}: ColumnAggregateHeaderProps<TRow>) {
  const aggregateValue = getAggregateValue({ rows, accessor, format, value, hasProvidedValue });

  return <div className={className}>{FORMAT_FNS[format](aggregateValue, fractionDigits)}</div>;
}

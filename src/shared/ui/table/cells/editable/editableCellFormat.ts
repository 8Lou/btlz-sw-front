import {
  formatCurrencyRub,
  formatFractionPercent,
  formatNumber,
  parseNumberValue,
  parseRubInput,
  roundTo,
} from '@/utils/format';

export type CellFormat = 'percent' | 'rub' | 'number' | 'text';

export interface FormatConfig {
  displayFn: (v: number | null) => string;
  toEditStr: (v: number | null) => string;
  parseSave: (s: string) => number | null;
  suffix: string;
  numericInputConfig?: {
    decimalScale: number;
    allowNegative: boolean;
  };
}

export const DEFAULT_FD: Record<CellFormat, number> = {
  percent: 2,
  rub: 2,
  number: 0,
  text: 0,
};

function clamp(n: number, min: number | undefined, max: number | undefined): number {
  let v = n;
  if (min !== undefined && v < min) v = min;
  if (max !== undefined && v > max) v = max;
  return v;
}

export function buildFormatConfig(
  format: CellFormat,
  fractionDigits: number,
  min?: number,
  max?: number,
): FormatConfig {
  const allowNegative = min === undefined || min < 0;

  switch (format) {
    case 'percent':
      return {
        displayFn: (v) => formatFractionPercent(v, fractionDigits),
        toEditStr: (v) => (v == null ? '' : String(roundTo(v * 100, fractionDigits))),
        parseSave: (s) => {
          const n = parseNumberValue(s);
          if (n === null) return null;
          return clamp(roundTo(n / 100, fractionDigits + 2), min, max);
        },
        suffix: '%',
        numericInputConfig: { decimalScale: fractionDigits, allowNegative },
      };
    case 'rub':
      return {
        displayFn: (v) => formatCurrencyRub(v, fractionDigits),
        toEditStr: (v) => (v == null ? '' : String(v)),
        parseSave: (s) => {
          const n = parseRubInput(s);
          if (n === null) return null;
          return clamp(roundTo(n, fractionDigits), min, max);
        },
        suffix: '₽',
        numericInputConfig: { decimalScale: fractionDigits, allowNegative },
      };
    case 'text':
      return {
        displayFn: (v) => (v === null ? '—' : String(v)),
        toEditStr: (v) => (v == null ? '' : String(v)),
        parseSave: parseNumberValue,
        suffix: '',
      };
    default: // 'number'
      return {
        displayFn: (v) => formatNumber(v, fractionDigits),
        toEditStr: (v) => (v == null ? '' : String(v)),
        parseSave: (s) => {
          const n = parseNumberValue(s);
          if (n === null) return null;
          return clamp(roundTo(n, fractionDigits), min, max);
        },
        suffix: '',
        numericInputConfig: { decimalScale: fractionDigits, allowNegative },
      };
  }
}

export function resolveFormatConfig({
  format,
  fractionDigits,
  min,
  max,
  customFormatValue,
  customParseValue,
}: {
  format?: CellFormat;
  fractionDigits: number;
  min?: number;
  max?: number;
  customFormatValue?: (v: number | null) => string;
  customParseValue?: (s: string) => number | null;
}): FormatConfig {
  if (format) {
    return buildFormatConfig(format, fractionDigits, min, max);
  }
  return {
    displayFn: customFormatValue ?? formatNumber,
    toEditStr: (v) => (v == null ? '' : String(v)),
    parseSave: customParseValue ?? parseNumberValue,
    suffix: '',
  };
}

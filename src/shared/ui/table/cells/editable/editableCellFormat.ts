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
  customEditFractionDigits,
  customToEditStr,
}: {
  format?: CellFormat;
  fractionDigits: number;
  min?: number;
  max?: number;
  customFormatValue?: (v: number | null) => string;
  customParseValue?: (s: string) => number | null;
  /** В кастомном режиме округлять значение в редакторе до этого числа знаков (и десятичный разряд инпута). */
  customEditFractionDigits?: number;
  /** Полное переопределение преобразования «значение → строка редактора» в кастомном режиме. */
  customToEditStr?: (v: number | null) => string;
}): FormatConfig {
  if (format) {
    return buildFormatConfig(format, fractionDigits, min, max);
  }

  const fd = customEditFractionDigits;
  const baseParse = customParseValue ?? parseNumberValue;
  const defaultToEditStr = (v: number | null) =>
    v == null ? '' : String(fd != null ? roundTo(v, fd) : v);

  return {
    displayFn: customFormatValue ?? formatNumber,
    toEditStr: customToEditStr ?? defaultToEditStr,
    parseSave: (s) => {
      const n = baseParse(s);

      if (n === null) return null;

      return fd != null ? roundTo(n, fd) : n;
    },
    suffix: '',
    // NumericFormat включаем только когда нужен дробный ввод (fd > 0). Для целых чисел
    // используем обычный <input> — react-number-format при инициализации с value сбрасывает
    // позицию курсора в начало, что ломает «курсор в конце» при входе в редактор.
    numericInputConfig:
      fd != null && fd > 0 ? { decimalScale: fd, allowNegative: true } : undefined,
  };
}

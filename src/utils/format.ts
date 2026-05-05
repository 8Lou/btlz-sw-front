import { Cabinet } from '@/app/settings/types/types';
import { Currency } from '@/shared/types/enums';

// Убирает разделители групп разрядов при копировании в буфер обмена
const DIGIT_GROUP_SEP_BETWEEN_DIGITS = /(?<=\d)\p{Zs}+(?=\d)/gu;

function stripDigitGroupSeparatorsIfChanged(s: string): string | null {
  const next = s.replace(DIGIT_GROUP_SEP_BETWEEN_DIGITS, '');
  return next === s ? null : next;
}

export function formatPieces(value?: number | null): string {
  return `${formatNumber(value, 0)} шт.`;
}

export function formatCurrencyRub(
  value: number | string | null | undefined,
  minimumFraction: number = 0,
  maximumFraction: number | undefined = undefined,
): string {
  const num = typeof value === 'string' ? Number(value) : value;
  const checkedNum = num === null || num === undefined || !isFinite(num as number) ? 0 : num;
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: Currency.RUB,
    minimumFractionDigits: minimumFraction,
    maximumFractionDigits: maximumFraction ?? minimumFraction,
    useGrouping: true,
  }).format(checkedNum);
}

export function formatCurrencyRubNullable(
  value: number | string | null | undefined,
  minimumFraction: number = 0,
  maximumFraction: number | undefined = undefined,
): string {
  if (value === null || value === undefined) return '';
  const num = typeof value === 'string' ? Number(value) : value;
  if (!isFinite(num as number)) return '';
  return formatCurrencyRub(num as number, minimumFraction, maximumFraction);
}

export function formatCurrencyRubNullableShort(
  value: number | string | null | undefined,
  minFraction: number = 0,
): string {
  return formatCurrencyRubNullable(value, minFraction).replace('₽', 'р.');
}

export function formatPercentWithOptions(
  value: number | string | null | undefined,
  {
    fractionDigits,
    multiplier,
    emptyValue,
    showPositiveSign = false,
    zeroValue,
    roundingDigits,
  }: {
    fractionDigits: number;
    multiplier: number;
    emptyValue: string;
    showPositiveSign?: boolean;
    zeroValue?: string;
    roundingDigits?: number;
  },
): string {
  if (value === null || value === undefined) return emptyValue;
  const num = typeof value === 'string' ? Number(value) : value;
  if (!isFinite(num as number)) return emptyValue;

  const percentValue = (num as number) * multiplier;
  const digitsForDisplay = roundingDigits ?? fractionDigits;
  const normalizedPercentValue =
    roundingDigits === undefined ? percentValue : roundTo(percentValue, roundingDigits);
  if (normalizedPercentValue === 0 && zeroValue !== undefined) return zeroValue;

  const formatted = new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: digitsForDisplay,
    maximumFractionDigits: digitsForDisplay,
    useGrouping: true,
  }).format(normalizedPercentValue);
  const sign = showPositiveSign && normalizedPercentValue > 0 ? '+' : '';

  return `${sign}${formatted}%`;
}

export function formatFractionPercent(
  value: number | string | null | undefined,
  fractionDigits: number = 2,
): string {
  const emptyValue = `${new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
    useGrouping: true,
  }).format(0)}%`;

  return formatPercentWithOptions(value, {
    fractionDigits,
    multiplier: 100,
    emptyValue,
  });
}

export function formatFractionPercentNullable(
  value: number | string | null | undefined,
  fractionDigits: number = 2,
): string {
  if (value === null || value === undefined) return '—';
  const num = typeof value === 'string' ? Number(value) : value;
  if (!isFinite(num as number)) return '';
  return formatFractionPercent(num as number, fractionDigits);
}

export function formatSignedPercentDelta(
  value: number | string | null | undefined,
  fractionDigits: number = 0,
): string {
  return formatPercentWithOptions(value, {
    fractionDigits,
    multiplier: 1,
    emptyValue: '',
    showPositiveSign: true,
    zeroValue: '0%',
  });
}

export function formatSignedFractionPercentDelta(
  value: number | string | null | undefined,
  fractionDigits: number = 1,
): string {
  return formatPercentWithOptions(value, {
    fractionDigits,
    multiplier: 100,
    emptyValue: '',
    showPositiveSign: true,
    zeroValue: `0,${'0'.repeat(fractionDigits)}%`,
  });
}

export function formatPercent(
  value: number | string | null | undefined,
  fractionDigits: number = 2,
): string {
  return formatFractionPercent(value, fractionDigits);
}

export function formatPercentOrDash(
  value: number | string | null | undefined,
  fractionDigits: number = 2,
): string {
  if (value === null || value === undefined) return '—';
  return formatPercent(value, fractionDigits);
}

export const formatPercentDynamic = (
  value: number | string | null | undefined,
  fractionDigits?: number,
): string => {
  return formatSignedPercentDelta(value, fractionDigits ?? 0);
};

export function formatNumber(
  value: number | string | null | undefined,
  fractionDigits = 0,
): string {
  if (value === null || value === undefined) return '0';
  const num = typeof value === 'string' ? Number(value) : value;
  if (!isFinite(num as number)) return '0';
  return new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
    useGrouping: true,
  }).format(num as number);
}

export const parseRubValue = (str: string): number | null => {
  const clean = str.replace(/[₽\s]/g, '').replace(',', '.');
  const num = Number(clean);
  return clean && Number.isFinite(num) ? num : null;
};

export const parseRubInput = (raw: string): number | null => {
  const s = raw.trim();
  if (!s) return null;

  const normalized = s.replaceAll(',', '.').replace(/р\.|[^\d.-]/g, '');

  if (!normalized) return null;
  const num = Number(normalized);
  return Number.isNaN(num) ? null : num;
};

export const formatDateRu = (value: string | null | undefined): string => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('ru-RU');
};

export function formatNumberNullable(
  value: number | string | null | undefined,
  fractionDigits = 0,
): string {
  if (value === null || value === undefined) return '';
  const num = typeof value === 'string' ? Number(value) : value;
  if (!isFinite(num as number)) return '';
  return formatNumber(num as number, fractionDigits);
}

export function formatValueOrDash<T>(
  value: T | null | undefined,
  formatter: (value: T) => string,
): string {
  if (value === null || value === undefined) return '—';
  return formatter(value);
}

export const parseNumberValue = (str: string): number | null => {
  const cleaned = str.replace(/\s/g, '').trim();
  if (!cleaned) return null;
  const num = Number(cleaned.replace(',', '.'));
  return Number.isNaN(num) ? null : num;
};

export function formatDigitForCopyBuffer(value: string): string {
  if (!value) return value;
  const stripped = stripDigitGroupSeparatorsIfChanged(value) ?? value;
  // Убираем символы валюты/процентов после числа: "1935665 ₽" → "1935665", "5,15%" → "5,15"
  return stripped.replace(/\s*[₽$€%]\s*$/u, '').trim();
}

/** Текст для text/plain при копировании выделения в числовом поле */
export function plainTextOverrideForInputCopy(
  value: string,
  selectionStart: number | null,
  selectionEnd: number | null,
): string | null {
  const a = selectionStart ?? 0;
  const b = selectionEnd ?? 0;
  if (a === b) return null;
  return stripDigitGroupSeparatorsIfChanged(value.slice(a, b));
}

export function roundTo(value: number, fractionDigits: number, numSystem: number = 10): number {
  const factor = Math.pow(numSystem, fractionDigits);
  return Math.round(value * factor) / factor;
}

//TODO refactor, duplicate logic with formatNumber
export function formatDecimalValueRender(value?: string | null | number, toFixed: number = 2) {
  if (!value && value !== 0 && value !== '') {
    return '0,00';
  }
  return `${Number(value).toFixed(toFixed).replace('.', ',')}`;
}

export const formatDateToDDMM = (dateStr: string): string => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) {
    const parts = dateStr.split('-');
    if (parts.length >= 3) {
      const day = parts[2].padStart(2, '0');
      const month = parts[1].padStart(2, '0');
      return `${day}.${month}`;
    }
    return dateStr;
  }
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}.${month}`;
};

export const formatDateToDDMMYYYY = (dateStr: string): string => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) {
    const parts = dateStr.split('-');
    if (parts.length >= 3) {
      const day = parts[2].padStart(2, '0');
      const month = parts[1].padStart(2, '0');
      const year = parts[0];
      return `${day}.${month}.${year}`;
    }
    return dateStr;
  }
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = String(date.getFullYear());
  return `${day}.${month}.${year}`;
};

export function formatDisplayValue(values: Cabinet[] | string[], maxVisible: number = 2): string {
  if (values.length === 0) return '';

  const isStringArray = (arr: Cabinet[] | string[]): arr is string[] => {
    return arr.length > 0 && typeof arr[0] === 'string';
  };

  if (isStringArray(values) && values.includes('Все')) {
    return 'Все';
  }

  const stringValues = values.map((value) => {
    if (typeof value === 'string') return value;
    return value.name;
  });

  if (stringValues.length <= maxVisible) {
    return stringValues.join(', ');
  }
  return `${stringValues.slice(0, maxVisible).join(', ')}, +${stringValues.length - maxVisible}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} Kb`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mb`;
}

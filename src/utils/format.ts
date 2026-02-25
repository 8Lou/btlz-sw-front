import { Cabinet } from '@/app/settings/types/types';

export function formatPieces(value?: number | null): string {
  if (value === null || value === undefined) return '0 шт.';
  return `${value} шт.`;
}

export function formatCurrencyRub(value: number | string | null | undefined): string {
  if (value === null || value === undefined) return '0 ₽';
  const num = typeof value === 'string' ? Number(value) : value;
  if (!isFinite(num as number)) return '0 ₽';
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num as number);
}


//TODO согласовать единый формат процентов
export const formatPercentDynamic = (
  val: number | null | undefined,
  fractionDigits?: number,
): string => {
  const digits = fractionDigits ?? 0;
  if (val === null || val === undefined || !Number.isFinite(val)) return '';
  if (val === 0) return '0%';
  const sign = val > 0 ? '+' : '';
  return `${sign}${val.toLocaleString('ru-RU', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}%`;
};

export function formatPercent(value: number | string | null | undefined, fractionDigits: number = 2): string {
  if (value === null || value === undefined) return '0,00%';
  const num = typeof value === 'string' ? Number(value) : value;
  if (!isFinite(num as number)) return '0%';
  const raw = num as number;
  const percentValue = raw * 100;
  const formatted = new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(percentValue);
  return `${formatted}%`;
}

export function formatNumber(value: number | string | null | undefined, fractionDigits = 0): string {
  if (value === null || value === undefined) return '0';
  const num = typeof value === 'string' ? Number(value) : value;
  if (!isFinite(num as number)) return '0';
  return new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(num as number);
}

//TODO need refactoring if in if
export function formatCellValueForCopy(value: unknown): string {
  if (value === null || value === undefined) {
    return '';
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      return '';
    }

    const first = value[0];
    
    if (typeof first === 'string' || typeof first === 'number') {
      return (value as (string | number)[]).join(', ');
    }

    if (first && typeof first === 'object') {
      const objArr = value as Record<string, unknown>[];
      const firstObj = objArr[0];
      
      const extractField = (fieldName: string): string => {
        return objArr
          .map((el) => {
            const fieldValue = el[fieldName];
            return typeof fieldValue === 'string' || typeof fieldValue === 'number' 
              ? String(fieldValue) 
              : '';
          })
          .filter(Boolean)
          .join(', ');
      };

      if ('searchKey' in firstObj) {
        return extractField('searchKey');
      }
      if ('name' in firstObj) {
        return extractField('name');
      }
      if ('title' in firstObj) {
        return extractField('title');
      }

      return objArr.map((el) => JSON.stringify(el)).join(', ');
    }
  }

  if (typeof value === 'object') {
    return JSON.stringify(value);
  }

  return String(value);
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


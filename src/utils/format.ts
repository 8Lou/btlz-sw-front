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

export function formatPercent(value: number | string | null | undefined): string {
  if (value === null || value === undefined) return '0%';
  const num = typeof value === 'string' ? Number(value) : value;
  if (!isFinite(num as number)) return '0%';
  const raw = num as number;
  const percentValue = Math.abs(raw) <= 1 ? raw * 100 : raw;
  const formatted = new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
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


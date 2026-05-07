export const fmtInt = (value: number): string => Math.round(value).toLocaleString('ru-RU');

export const fmt2 = (value: number): string =>
  value.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const fmtPct = (value: number): string => `${fmt2(value)} %`;

export const fmtRub = (value: number): string => (value === 0 ? '0' : `${fmtInt(value)} ₽`);

export const fmtRub2 = (value: number): string => (value === 0 ? '0' : `${fmt2(value)} ₽`);

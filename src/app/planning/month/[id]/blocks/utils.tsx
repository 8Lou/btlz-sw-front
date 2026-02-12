import { createColumnHelper } from '@tanstack/react-table';
import { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';

export const columnHelper = createColumnHelper<MonthlyPlanningRow>();

export const WIDTHS = {
  XXSM: 60,
  XSM: 80,
  SM: 100,
  MD: 120,
  LG: 136,
  XL: 150,
  XL2: 166,
  XL3: 180,
  XL4: 200,
  XL5: 250,
};

export const formatRubValue = (val: number | null): string => {
  if (val === null) return '';
  if (val === 0) return '0 ₽';
  return `${val.toLocaleString('ru-RU')} ₽`;
};

export const formatPercentValue = (val: number | null): string => {
  if (val === null) return '';
  if (val === 0) return '0%';
  const sign = val > 0 ? '+' : '';
  return `${sign}${val.toLocaleString('ru-RU', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })}%`;
};

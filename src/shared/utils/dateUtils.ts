import { months } from '@/shared/consts/months';

export const formatDateToRu = (date: Date): string => {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}.${month}.${year}`;
};

export const getCurrentMonth = (): number => new Date().getMonth() + 1;

export const getMonthLabel = (month?: number): string => {
  if (!month) return 'Месяц';
  const current = months.find((m) => Number(m.value) === month);
  return current?.label ?? 'Месяц';
};

export const getFirstDayOfMonth = (month: number): Date => {
  const year = new Date().getFullYear();
  return new Date(year, month - 1, 1);
};

export const getSelectedDate = (month: number): Date => {
  return new Date(new Date().getFullYear(), month - 1, 1);
};

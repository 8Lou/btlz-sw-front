import { subDays, subMonths, startOfDay, startOfMonth } from 'date-fns';
import { months } from '@/shared/consts/months';

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export const formatDateToRu = (date: Date): string => {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}.${month}.${year}`;
};

export const parseLocalDate = (value: string): Date | null => {
  const match = ISO_DATE_PATTERN.exec(value);
  if (!match) {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  const [, year, month, day] = match;
  return new Date(Number(year), Number(month) - 1, Number(day));
};

export const formatLocalDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

export const formatLocalDateStringForDisplay = (value: string): string => {
  if (!value) return '';

  const date = parseLocalDate(value);
  return date ? formatDateToRu(date) : value;
};

export const getCurrentMonth = (): number => new Date().getMonth() + 1;

export const getMonthLabel = (month?: number): string => {
  if (!month) return 'Месяц';
  const current = months.find((m) => Number(m.value) === month);
  return current?.label ?? 'Месяц';
};

export const getFirstDayOfMonth = (month: number, year?: number): Date => {
  const yearValue = year ?? new Date().getFullYear();
  return new Date(yearValue, month - 1, 1);
};

export const getSelectedDate = (month: number, year?: number): Date => {
  const yearValue = year ?? new Date().getFullYear();
  return new Date(yearValue, month - 1, 1);
};

export const getThirtyDayDataWindowStartDate = (
  month: number,
  year: number,
  today: Date = new Date(),
): Date => {
  const monthStart = new Date(year, month - 1, 1);
  const todayStart = startOfDay(today);
  const monthStartStart = startOfDay(monthStart);

  if (monthStartStart > todayStart) {
    const yesterday = subDays(todayStart, 1);
    return subDays(yesterday, 29);
  }

  return startOfMonth(subMonths(monthStart, 1));
};

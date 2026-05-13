import { getMonthPlanningWeek5DayCount } from '@/app/planning/month/[id]/lib/week-days';

export const getWeek5DaysCount = getMonthPlanningWeek5DayCount;

export const getWeek5Label = (year: number, month: number) => {
  const days = getMonthPlanningWeek5DayCount(year, month);

  return `Неделя 5 (${days} дн.)`;
};

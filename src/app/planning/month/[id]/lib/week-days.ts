import { useTableData } from '@/app/planning/month/[id]/context/TableDataContext';

export const MONTHLY_PLANNING_WEEK5_COLUMN_IDS = [
  'orders_plan_w5_sum',
  'orders_plan_w5_count',
  'buyouts_plan_w5_sum',
  'buyouts_plan_w5_count',
  'plan_by_week2_w5_sum',
  'plan_by_week2_w5_count',
  'week_5_plan',
  'week_5_percent',
] as const;

export function getMonthPlanningWeek5DayCount(year: number, month: number) {
  const daysInMonth = new Date(year, month, 0).getDate();

  return Math.max(0, daysInMonth - 28);
}

export function hasMonthPlanningWeek5(year: number, month: number) {
  return getMonthPlanningWeek5DayCount(year, month) > 0;
}

export function useWeek5Days() {
  const { filters } = useTableData();
  const month = filters?.month ?? new Date().getMonth() + 1;
  const year = filters?.year ?? new Date().getFullYear();

  return getMonthPlanningWeek5DayCount(year, month);
}

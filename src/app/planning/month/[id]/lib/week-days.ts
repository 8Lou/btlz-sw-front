import { useTableData } from '@/app/planning/month/[id]/context/TableDataContext';

export function useWeek5Days(): number {
  const { filters } = useTableData();
  const month = filters?.month ?? new Date().getMonth() + 1;
  const year = new Date().getFullYear();
  const weekDays = getMonthPlanningWeekDays(year, month);
  return weekDays[4] ?? 7;
}

export function getMonthPlanningWeekDays(year: number, month: number): number[] {
  const firstDay = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0);

  const firstMonday = new Date(firstDay);
  const dow = firstDay.getDay();
  firstMonday.setDate(firstDay.getDate() - (dow === 0 ? 6 : dow - 1));

  const weeks: number[] = [];
  const cursor = new Date(firstMonday);

  while (cursor <= lastDay) {
    const weekEnd = new Date(cursor);
    weekEnd.setDate(cursor.getDate() + 6);

    const clampedStart = cursor < firstDay ? new Date(firstDay) : new Date(cursor);
    const clampedEnd = weekEnd > lastDay ? new Date(lastDay) : new Date(weekEnd);

    const days = Math.round((clampedEnd.getTime() - clampedStart.getTime()) / 86_400_000) + 1;
    weeks.push(days);

    cursor.setDate(cursor.getDate() + 7);
  }

  if (weeks.length > 1 && weeks[0] < 4) {
    weeks[1] += weeks[0];
    weeks.shift();
  }

  const result = weeks.slice(0, 4);
  const w5Plus = weeks.slice(4).reduce((sum, d) => sum + d, 0);
  if (w5Plus > 0) result.push(w5Plus);

  return result;
}

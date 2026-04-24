import { getMonthPlanningWeek5DayCount, hasMonthPlanningWeek5 } from '../week-days';

describe('getMonthPlanningWeek5DayCount', () => {
  it('28 days → 0', () => {
    expect(getMonthPlanningWeek5DayCount(2026, 2)).toBe(0);
    expect(hasMonthPlanningWeek5(2026, 2)).toBe(false);
  });

  it('29 days → 1', () => {
    expect(getMonthPlanningWeek5DayCount(2024, 2)).toBe(1);
  });

  it('30 days → 2', () => {
    expect(getMonthPlanningWeek5DayCount(2026, 4)).toBe(2);
  });

  it('31 days → 3', () => {
    expect(getMonthPlanningWeek5DayCount(2026, 1)).toBe(3);
    expect(hasMonthPlanningWeek5(2026, 1)).toBe(true);
  });
});

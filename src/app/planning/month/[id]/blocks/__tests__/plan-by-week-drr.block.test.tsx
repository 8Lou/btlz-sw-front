import { planByWeekDrrBlock } from '../plan-by-week-drr';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { createMonthlyPlanningRow } from './createMonthlyPlanningRow';

describe('planByWeekDrrBlock', () => {
  const createRow = (partial: Partial<MonthlyPlanningRow>): MonthlyPlanningRow =>
    createMonthlyPlanningRow({
      drrPrevMonth: 0.2,
      ...partial,
    });

  it('has correct id', () => {
    expect(planByWeekDrrBlock.id).toBe('plan_by_week_drr');
  });

  it('accessor returns primary numeric field for sorting (drrPrevMonth)', () => {
    const row = createRow({ drrPrevMonth: 0.35 });

    const [column] = planByWeekDrrBlock.columns as {
      accessorFn: (r: MonthlyPlanningRow) => unknown;
    }[];

    const value = column.accessorFn(row);

    expect(value).toBe(0.35);
  });
});

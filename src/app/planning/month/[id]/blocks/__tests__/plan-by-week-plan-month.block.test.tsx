import { planByWeekPlanMonthBlock } from '../plan-by-week-plan-month';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { createMonthlyPlanningRow } from './createMonthlyPlanningRow';

describe('planByWeekPlanMonthBlock', () => {
  const createRow = (partial: Partial<MonthlyPlanningRow>): MonthlyPlanningRow =>
    createMonthlyPlanningRow({
      drrMonth: 0.1,
      advSum: 100,
      ...partial,
    });

  it('has correct id', () => {
    expect(planByWeekPlanMonthBlock.id).toBe('plan_by_week_plan_month');
  });

  it('columns access advSum and drrMonth values', () => {
    const row = createRow({});

    const [group] = planByWeekPlanMonthBlock.columns as {
      columns: { accessorFn: (r: MonthlyPlanningRow) => unknown }[];
    }[];
    const [advCol, drrCol] = group.columns;

    expect(advCol.accessorFn(row)).toBe(100);
    expect(drrCol.accessorFn(row)).toBe(0.1);
  });
});

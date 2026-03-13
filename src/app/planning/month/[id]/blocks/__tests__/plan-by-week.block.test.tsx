import { planByWeekBlock } from '../plan-by-week';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { createMonthlyPlanningRow } from './createMonthlyPlanningRow';

describe('planByWeekBlock', () => {
  const createRow = (partial: Partial<MonthlyPlanningRow>): MonthlyPlanningRow =>
    createMonthlyPlanningRow({
      drrW1: 1,
      drrW2: 2,
      drrW3: 3,
      drrW4: 4,
      drrW5: 5,
      drrRubW1: 10,
      drrRubW2: 20,
      drrRubW3: 30,
      drrRubW4: 40,
      drrRubW5: 50,
      ...partial,
    });

  it('has correct id and section metadata', () => {
    expect(planByWeekBlock.id).toBe('plan_by_week2');
    expect(planByWeekBlock.section?.id).toBe('plan_by_week2');
    expect(planByWeekBlock.section?.columnIds).toContain('plan_by_week2_w1_sum');
  });

  it('group columns expose week sums and counts', () => {
    const row = createRow({});

    const [firstGroup] = planByWeekBlock.columns as {
      columns: { accessorFn: (r: MonthlyPlanningRow) => unknown }[];
    }[];

    const [sumCol, countCol] = firstGroup.columns;

    expect(sumCol.accessorFn(row)).toBe(10);
    expect(countCol.accessorFn(row)).toBe(1);
  });
});

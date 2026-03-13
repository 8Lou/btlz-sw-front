import { weeklyPlanCalcBlock } from '../weekly-plan-calculation';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { createMonthlyPlanningRow } from './createMonthlyPlanningRow';

describe('weeklyPlanCalcBlock', () => {
  const createRow = (partial: Partial<MonthlyPlanningRow>): MonthlyPlanningRow =>
    createMonthlyPlanningRow(partial);

  it('has correct id and section configuration', () => {
    expect(weeklyPlanCalcBlock.id).toBe('weekly_plan_calculation');
    expect(weeklyPlanCalcBlock.section?.id).toBe('weekly_plan_calculation');
    expect(weeklyPlanCalcBlock.section?.columnIds).toEqual(
      expect.arrayContaining([
        'week_1_plan',
        'week_2_plan',
        'week_3_plan',
        'week_4_plan',
        'week_5_plan',
        'week_6_plan',
        'week_7_plan',
      ]),
    );
  });

  it('provides columns with working accessors for week values', () => {
    const row = createRow({
      planMonthW1: 10,
      planMonthW2: 20,
      planMonthW3: 30,
      planMonthW4: 40,
      planMonthW5: 50,
      planMonth: 150,
      ordersDynamicsPrevMonth: 0.1,
    });

    const columns = weeklyPlanCalcBlock.columns as {
      accessorFn: (r: MonthlyPlanningRow) => unknown;
    }[];

    const accessorValues = columns.map((col) => col.accessorFn(row));

    expect(accessorValues).toEqual([10, 20, 30, 40, 50, 150, 0.1]);
  });
});

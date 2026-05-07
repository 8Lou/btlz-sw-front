import { weeklyPlanCalcBlock } from '../weekly-plan-calculation';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { createMonthlyPlanningRow } from './createMonthlyPlanningRow';

describe('weeklyPlanCalcBlock', () => {
  const createRow = (partial: Partial<MonthlyPlanningRow>): MonthlyPlanningRow =>
    createMonthlyPlanningRow(partial);

  it('has correct id and section configuration', () => {
    expect(weeklyPlanCalcBlock.id).toBe('weekly_plan_calculation');
    expect(weeklyPlanCalcBlock.section?.id).toBe('weekly_plan_calculation');
    // При свёртке скрываются только понедельные колонки 1-5;
    // «План месяц» (week_6) и «Динамика» (week_7) всегда видны.
    // Для недель 1-5 скрываются и сумма, и %.
    expect(weeklyPlanCalcBlock.section?.columnIds).toEqual([
      'week_1_plan',
      'week_1_percent',
      'week_2_plan',
      'week_2_percent',
      'week_3_plan',
      'week_3_percent',
      'week_4_plan',
      'week_4_percent',
      'week_5_plan',
      'week_5_percent',
    ]);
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

    // Колонки лежат под верхней группой «План продаж».
    const groupCol = weeklyPlanCalcBlock.columns[0] as unknown as {
      columns: { accessorFn: (r: MonthlyPlanningRow) => unknown }[];
    };
    const leafColumns = groupCol.columns;

    const accessorValues = leafColumns.map((col) => col.accessorFn(row));

    expect(accessorValues).toEqual([
      10,
      10 / 150,
      20,
      20 / 150,
      30,
      30 / 150,
      40,
      40 / 150,
      50,
      50 / 150,
      150,
      0.1,
    ]);
  });
});

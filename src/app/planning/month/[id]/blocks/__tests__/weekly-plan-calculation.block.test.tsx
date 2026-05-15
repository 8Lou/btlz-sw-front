import type { AccessorFn, ColumnDef } from '@tanstack/react-table';
import { weeklyPlanCalcBlock } from '../weekly-plan-calculation';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { createMonthlyPlanningRow } from './createMonthlyPlanningRow';

type PlanningColumnDef = ColumnDef<MonthlyPlanningRow>;

function isColumnGroup(
  col: PlanningColumnDef,
): col is PlanningColumnDef & { columns: PlanningColumnDef[] } {
  return 'columns' in col && Array.isArray(col.columns) && col.columns.length > 0;
}

type AccessorFnColumn = PlanningColumnDef & {
  accessorFn: AccessorFn<MonthlyPlanningRow, unknown>;
};

function hasAccessorFn(col: PlanningColumnDef): col is AccessorFnColumn {
  return 'accessorFn' in col && typeof col.accessorFn === 'function';
}

function flattenAccessorColumns(
  cols: PlanningColumnDef[],
): Array<Pick<AccessorFnColumn, 'accessorFn'>> {
  return cols.flatMap((col) => {
    if (isColumnGroup(col)) {
      return flattenAccessorColumns(col.columns);
    }

    if (hasAccessorFn(col)) {
      return [{ accessorFn: col.accessorFn }];
    }

    return [];
  });
}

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
    const groupCol = weeklyPlanCalcBlock.columns[0];

    expect(isColumnGroup(groupCol)).toBe(true);

    if (!isColumnGroup(groupCol)) {
      return;
    }

    const leafColumns = flattenAccessorColumns(groupCol.columns);

    const accessorValues = leafColumns.map((col) => col.accessorFn(row, 0));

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

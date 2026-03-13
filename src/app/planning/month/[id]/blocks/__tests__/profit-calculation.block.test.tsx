import { profitCalculationBlock } from '../profit-calculation';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { createMonthlyPlanningRow } from './createMonthlyPlanningRow';

describe('profitCalculationBlock', () => {
  const createRow = (partial: Partial<MonthlyPlanningRow>): MonthlyPlanningRow =>
    createMonthlyPlanningRow({
      avgPrice: 100,
      buyoutPercent: 0.5,
      profitBeforeDrr: 100,
      profitWithDrr: -50,
      ...partial,
    });

  it('has correct id', () => {
    expect(profitCalculationBlock.id).toBe('profit_calculation');
  });

  it('group columns read profitBeforeDrr and profitWithDrr', () => {
    const row = createRow({});

    const [group] = profitCalculationBlock.columns as {
      columns: { accessorFn: (r: MonthlyPlanningRow) => unknown }[];
    }[];
    const [beforeCol, withCol] = group.columns;

    expect(beforeCol.accessorFn(row)).toBe(100);
    expect(withCol.accessorFn(row)).toBe(-50);
  });
});

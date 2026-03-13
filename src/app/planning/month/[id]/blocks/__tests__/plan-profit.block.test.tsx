import { planProfitBlock } from '../plan-profit';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { createMonthlyPlanningRow } from './createMonthlyPlanningRow';

describe('planProfitBlock', () => {
  const createRow = (partial: Partial<MonthlyPlanningRow>): MonthlyPlanningRow =>
    createMonthlyPlanningRow({
      avgPrice: 100,
      buyoutPercent: 0.5,
      ...partial,
    });

  it('has correct id and section configuration', () => {
    expect(planProfitBlock.id).toBe('profit_plan');
    expect(planProfitBlock.section?.id).toBe('profit_plan');
    expect(planProfitBlock.section?.columnIds).toEqual(['middle_bill', 'percent_buyout']);
  });

  it('columns read avgPrice and buyoutPercent from row', () => {
    const row = createRow({});

    const [group] = planProfitBlock.columns as {
      columns: { accessorFn: (r: MonthlyPlanningRow) => unknown }[];
    }[];
    const [avgPriceCol, buyoutPercentCol] = group.columns;

    expect(avgPriceCol.accessorFn(row)).toBe(100);
    expect(buyoutPercentCol.accessorFn(row)).toBe(0.5);
  });
});

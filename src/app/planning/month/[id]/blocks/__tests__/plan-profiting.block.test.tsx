import { planProfitingBlock } from '../profit-planning';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { createMonthlyPlanningRow } from './createMonthlyPlanningRow';

describe('planProfitingBlock', () => {
  const createRow = (partial: Partial<MonthlyPlanningRow>): MonthlyPlanningRow =>
    createMonthlyPlanningRow({
      avgPrice: 100,
      buyoutPercent: 0.5,
      sebesRub: 10,
      markirovkaRub: 1,
      percMp: 0.1,
      acquiringPerc: 0.02,
      taxTotalPerc: 0.06,
      deliveryMpWithBuyoutRub: 5,
      hranenieRub: 2,
      spp: 0.03,
      additionalCosts: 4,
      priemkaRub: 1,
      priceBeforeSpp: 90,
      priceWithSpp: 80,
      marginBeforeDrr: 0.2,
      marginWithDrr: 0.15,
      ...partial,
    });

  it('has correct id', () => {
    expect(planProfitingBlock.id).toBe('profit_planing');
  });

  it('accessors use mocked planning values when field is null', () => {
    const row = createRow({
      avgPrice: null as unknown as number,
    });

    const [group] = planProfitingBlock.columns as {
      columns: { accessorFn: (r: MonthlyPlanningRow) => unknown }[];
    }[];
    const someColumn = group.columns[0];

    const value = someColumn.accessorFn(row);
    expect(value).not.toBeNull();
  });
});

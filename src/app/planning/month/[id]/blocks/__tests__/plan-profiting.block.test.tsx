import {
  planProfitingExpensesBlock,
  planProfitingMainBlock,
  planProfitingMarginsBlock,
} from '@/app/planning/month/[id]/blocks/profit-planning';
import type { MonthlyPlanningRow } from '@/app/planning/month/[id]/model/MonthlyPlanningRow';
import { createMonthlyPlanningRow } from './createMonthlyPlanningRow';

describe('planProfiting blocks', () => {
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

  it('main block has expected id', () => {
    expect(planProfitingMainBlock.id).toBe('profit_planing_main');
  });

  it('expenses section starts collapsed by default', () => {
    expect(planProfitingExpensesBlock.section?.defaultExpanded).toBe(false);
    expect(planProfitingExpensesBlock.section?.id).toBe('profit_planing_per_unit_expenses');
  });

  it('accessors use mocked planning values when field is null', () => {
    const row = createRow({
      avgPrice: null as unknown as number,
    });

    const [group] = planProfitingMainBlock.columns as {
      columns: { accessorFn: (r: MonthlyPlanningRow) => unknown }[];
    }[];
    const someColumn = group.columns[0];

    const value = someColumn.accessorFn(row);
    expect(value).not.toBeNull();
  });

  it('margins block exposes margin columns', () => {
    const [group] = planProfitingMarginsBlock.columns as {
      columns: { id: string }[];
    }[];
    expect(group.columns.map((c) => c.id)).toEqual(['margin_before_drr', 'margin_with_drr']);
  });
});

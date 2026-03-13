import { planDrrBlock } from '../plan-drr';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { createMonthlyPlanningRow } from './createMonthlyPlanningRow';

describe('planDrrBlock', () => {
  const createRow = (partial: Partial<MonthlyPlanningRow>): MonthlyPlanningRow =>
    createMonthlyPlanningRow({
      advSumAutoSearch: 100,
      drrFromOrdersPrev: 0.1,
      drrFromBuyoutsPrev: 0.2,
      ...partial,
    });

  it('has correct id and section configuration', () => {
    expect(planDrrBlock.id).toBe('drr_prev_30');
    expect(planDrrBlock.section?.id).toBe('drr_prev_30');
    expect(planDrrBlock.section?.columnIds).toEqual([
      'drr_prev30_rub',
      'drr_prev30_from_orders',
      'drr_prev30_from_buyouts',
    ]);
  });

  it('columns read DRR fields from row', () => {
    const row = createRow({});

    const [group] = planDrrBlock.columns as {
      columns: { accessorFn: (r: MonthlyPlanningRow) => unknown }[];
    }[];
    const [rubCol, fromOrdersCol, fromBuyoutsCol] = group.columns;

    expect(rubCol.accessorFn(row)).toBe(100);
    expect(fromOrdersCol.accessorFn(row)).toBe(0.1);
    expect(fromBuyoutsCol.accessorFn(row)).toBe(0.2);
  });
});

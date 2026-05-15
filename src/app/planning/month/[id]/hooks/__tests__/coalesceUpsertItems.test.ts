import { coalesceUpsertItems } from '../useMonthlyPlanningUpsertQueue';

describe('coalesceUpsertItems', () => {
  it('merges scalar fields for the same nmId', () => {
    expect(
      coalesceUpsertItems([
        { nmId: 1, planMonth: 100 },
        { nmId: 1, strategy: 'growth' },
      ]),
    ).toEqual([{ nmId: 1, planMonth: 100, strategy: 'growth' }]);
  });

  it('keeps the latest weekPercentPatch for the same week', () => {
    expect(
      coalesceUpsertItems([
        { nmId: 1, weekPercentPatch: { week: 2, percent: 0.2 } },
        { nmId: 1, weekPercentPatch: { week: 2, percent: 0.3 } },
      ]),
    ).toEqual([{ nmId: 1, weekPercentPatch: { week: 2, percent: 0.3 } }]);
  });

  it('emits separate items for different weekPercentPatch weeks', () => {
    expect(
      coalesceUpsertItems([
        { nmId: 1, weekPercentPatch: { week: 1, percent: 0.2 } },
        { nmId: 1, weekPercentPatch: { week: 3, percent: 0.5 } },
      ]),
    ).toEqual([
      { nmId: 1, weekPercentPatch: { week: 1, percent: 0.2 } },
      { nmId: 1, weekPercentPatch: { week: 3, percent: 0.5 } },
    ]);
  });

  it('merges scalars with multiple weekPercentPatch items', () => {
    expect(
      coalesceUpsertItems([
        { nmId: 1, planMonth: 500, weekPercentPatch: { week: 1, percent: 0.2 } },
        { nmId: 1, weekPercentPatch: { week: 2, percent: 0.3 } },
      ]),
    ).toEqual([
      { nmId: 1, planMonth: 500, weekPercentPatch: { week: 1, percent: 0.2 } },
      { nmId: 1, weekPercentPatch: { week: 2, percent: 0.3 } },
    ]);
  });
});

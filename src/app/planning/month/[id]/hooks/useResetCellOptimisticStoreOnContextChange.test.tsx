import { act, renderHook } from '@testing-library/react';
import { selectOptimisticFieldValue, useCellOptimisticStore } from '../store/cellOptimisticStore';
import { useResetCellOptimisticStoreOnContextChange } from './useResetCellOptimisticStoreOnContextChange';

describe('useResetCellOptimisticStoreOnContextChange', () => {
  beforeEach(() => {
    useCellOptimisticStore.getState().reset();
  });

  afterEach(() => {
    useCellOptimisticStore.getState().reset();
  });

  it('clears optimistic overlay after month changes', () => {
    const { rerender } = renderHook(
      ({ month }) =>
        useResetCellOptimisticStoreOnContextChange({
          workspaceId: 1,
          month,
          year: 2026,
        }),
      { initialProps: { month: 4 } },
    );

    act(() => {
      useCellOptimisticStore.getState().applyPatch(10, { planMonth: 500 });
    });

    expect(selectOptimisticFieldValue(10, 'planMonth')(useCellOptimisticStore.getState())).toBe(
      500,
    );

    rerender({ month: 5 });

    expect(
      selectOptimisticFieldValue(10, 'planMonth')(useCellOptimisticStore.getState()),
    ).toBeUndefined();
  });
});

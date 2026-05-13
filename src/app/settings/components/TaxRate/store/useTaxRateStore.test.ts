import { act } from '@testing-library/react';
import { useTaxRateStore } from './useTaxRateStore';

function resetStore() {
  act(() => {
    useTaxRateStore.setState({
      serverMonths: {
        1: { taxType: 'УСН', rate: 0, vatRate: 0 },
        2: { taxType: 'УСН', rate: 0, vatRate: 0 },
        3: { taxType: 'УСН', rate: 0, vatRate: 0 },
        4: { taxType: 'УСН', rate: 0, vatRate: 0 },
        5: { taxType: 'УСН', rate: 0, vatRate: 0 },
        6: { taxType: 'УСН', rate: 0, vatRate: 0 },
        7: { taxType: 'УСН', rate: 0, vatRate: 0 },
        8: { taxType: 'УСН', rate: 0, vatRate: 0 },
        9: { taxType: 'УСН', rate: 0, vatRate: 0 },
        10: { taxType: 'УСН', rate: 10, vatRate: 0 },
        11: { taxType: 'УСН', rate: 11, vatRate: 0 },
        12: { taxType: 'УСН', rate: 12, vatRate: 0 },
      },
      draftMonths: {
        1: { taxType: 'УСН', rate: 0, vatRate: 0 },
        2: { taxType: 'УСН', rate: 0, vatRate: 0 },
        3: { taxType: 'УСН', rate: 0, vatRate: 0 },
        4: { taxType: 'УСН', rate: 0, vatRate: 0 },
        5: { taxType: 'УСН', rate: 0, vatRate: 0 },
        6: { taxType: 'УСН', rate: 0, vatRate: 0 },
        7: { taxType: 'УСН', rate: 0, vatRate: 0 },
        8: { taxType: 'УСН', rate: 0, vatRate: 0 },
        9: { taxType: 'УСН', rate: 0, vatRate: 0 },
        10: { taxType: 'УСН', rate: 10, vatRate: 0 },
        11: { taxType: 'УСН', rate: 11, vatRate: 0 },
        12: { taxType: 'УСН', rate: 12, vatRate: 0 },
      },
    });
  });
}

describe('useTaxRateStore', () => {
  beforeEach(() => {
    resetStore();
  });

  test('updateMonth applies from selected month through December', () => {
    act(() => {
      useTaxRateStore.getState().updateMonth(11, 'rate', 99);
    });

    const { draftMonths } = useTaxRateStore.getState();

    expect(draftMonths[10].rate).toBe(10);
    expect(draftMonths[11].rate).toBe(99);
    expect(draftMonths[12].rate).toBe(99);
  });

  test('updateQuarter for Q4 always starts from October (first month of quarter)', () => {
    act(() => {
      useTaxRateStore.getState().updateQuarter(4, 'rate', 33);
    });

    const { draftMonths } = useTaxRateStore.getState();

    expect(draftMonths[9].rate).toBe(0);
    expect(draftMonths[10].rate).toBe(33);
    expect(draftMonths[11].rate).toBe(33);
    expect(draftMonths[12].rate).toBe(33);
  });

  test('updateQuarter for Q1 cascades October through December too', () => {
    act(() => {
      useTaxRateStore.getState().updateQuarter(1, 'rate', 5);
    });

    const { draftMonths } = useTaxRateStore.getState();

    for (let m = 1; m <= 12; m++) {
      expect(draftMonths[m].rate).toBe(5);
    }
  });

  test('resetDraft restores server state', () => {
    act(() => {
      useTaxRateStore.getState().updateMonth(1, 'rate', 99);
    });
    act(() => {
      useTaxRateStore.getState().resetDraft();
    });

    const { draftMonths } = useTaxRateStore.getState();

    expect(draftMonths[1].rate).toBe(0);
    expect(draftMonths[10].rate).toBe(10);
  });

  test('isDirty returns false when draft matches server', () => {
    expect(useTaxRateStore.getState().isDirty()).toBe(false);
  });

  test('isDirty returns true after a change', () => {
    act(() => {
      useTaxRateStore.getState().updateMonth(1, 'rate', 50);
    });
    expect(useTaxRateStore.getState().isDirty()).toBe(true);
  });

  test('isQuarterMixed returns false when all months in quarter have same values', () => {
    expect(useTaxRateStore.getState().isQuarterMixed(1)).toBe(false);
  });

  test('isQuarterMixed returns true when months in Q4 differ', () => {
    expect(useTaxRateStore.getState().isQuarterMixed(4)).toBe(true);
  });
});

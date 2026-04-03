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
      expandedQuarters: new Set<number>(),
      lastEditedMonth: null,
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

    const { draftMonths, lastEditedMonth } = useTaxRateStore.getState();
    expect(draftMonths[10].rate).toBe(10);
    expect(draftMonths[11].rate).toBe(99);
    expect(draftMonths[12].rate).toBe(99);
    expect(lastEditedMonth).toBe(11);
  });

  test('updateQuarter for Q4 starts from last edited month inside the quarter (Nov) and does not touch Oct', () => {
    act(() => {
      useTaxRateStore.getState().updateMonth(11, 'rate', 50);
    });

    act(() => {
      useTaxRateStore.getState().updateQuarter(4, 'rate', 77);
    });

    const { draftMonths } = useTaxRateStore.getState();
    expect(draftMonths[10].rate).toBe(10);
    expect(draftMonths[11].rate).toBe(77);
    expect(draftMonths[12].rate).toBe(77);
  });

  test('updateQuarter for Q4 without prior month edit starts from Oct', () => {
    act(() => {
      useTaxRateStore.getState().updateQuarter(4, 'rate', 33);
    });

    const { draftMonths } = useTaxRateStore.getState();
    expect(draftMonths[10].rate).toBe(33);
    expect(draftMonths[11].rate).toBe(33);
    expect(draftMonths[12].rate).toBe(33);
  });
});

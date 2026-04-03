import { create } from 'zustand';
import type { TaxRateMonthData } from '../api/tax-rate.api';

export interface MonthData {
  taxType: string;
  rate: number | null;
  vatRate: number | null;
}

type MonthField = keyof MonthData;

interface TaxRateState {
  serverMonths: Record<number, MonthData>;
  draftMonths: Record<number, MonthData>;
  expandedQuarters: Set<number>;
  lastEditedMonth: number | null;

  setServerData: (months: TaxRateMonthData[]) => void;
  updateMonth: (month: number, field: MonthField, value: string | number | null) => void;
  updateQuarter: (quarter: number, field: MonthField, value: string | number | null) => void;
  resetDraft: () => void;
  toggleQuarter: (quarter: number) => void;
  isDirty: () => boolean;
  getDraftMonths: () => TaxRateMonthData[];
  getQuarterValue: (quarter: number) => MonthData;
  isQuarterMixed: (quarter: number) => boolean;
}

function createEmptyMonths(): Record<number, MonthData> {
  const months: Record<number, MonthData> = {};
  for (let i = 1; i <= 12; i++) {
    months[i] = { taxType: 'УСН', rate: 0, vatRate: 0 };
  }
  return months;
}

function cloneMonths(months: Record<number, MonthData>): Record<number, MonthData> {
  const clone: Record<number, MonthData> = {};
  for (let i = 1; i <= 12; i++) {
    clone[i] = { ...months[i] };
  }
  return clone;
}

function monthsEqual(a: Record<number, MonthData>, b: Record<number, MonthData>): boolean {
  for (let i = 1; i <= 12; i++) {
    if (a[i].taxType !== b[i].taxType || a[i].rate !== b[i].rate || a[i].vatRate !== b[i].vatRate) {
      return false;
    }
  }
  return true;
}

function getQuarterMonths(quarter: number): [number, number, number] {
  const first = (quarter - 1) * 3 + 1;
  return [first, first + 1, first + 2];
}

function applyFromMonth(
  draft: Record<number, MonthData>,
  startMonth: number,
  field: MonthField,
  value: string | number | null,
): void {
  for (let m = startMonth; m <= 12; m++) {
    (draft[m] as unknown as Record<string, unknown>)[field] = value;
  }
}

export const useTaxRateStore = create<TaxRateState>((set, get) => ({
  serverMonths: createEmptyMonths(),
  draftMonths: createEmptyMonths(),
  expandedQuarters: new Set<number>(),
  lastEditedMonth: null,

  setServerData: (months: TaxRateMonthData[]) => {
    const serverMonths: Record<number, MonthData> = {};
    for (const m of months) {
      serverMonths[m.month] = {
        taxType: m.taxType,
        rate: m.rate,
        vatRate: m.vatRate,
      };
    }
    set({
      serverMonths,
      draftMonths: cloneMonths(serverMonths),
    });
  },

  updateMonth: (month: number, field: MonthField, value: string | number | null) => {
    set((state) => {
      const draft = cloneMonths(state.draftMonths);
      applyFromMonth(draft, month, field, value);
      return { draftMonths: draft, lastEditedMonth: month };
    });
  },

  updateQuarter: (quarter: number, field: MonthField, value: string | number | null) => {
    set((state) => {
      const draft = cloneMonths(state.draftMonths);
      const [firstMonth, , lastMonth] = getQuarterMonths(quarter);
      const startMonth =
        state.lastEditedMonth !== null &&
        state.lastEditedMonth >= firstMonth &&
        state.lastEditedMonth <= lastMonth
          ? state.lastEditedMonth
          : firstMonth;
      applyFromMonth(draft, startMonth, field, value);
      return { draftMonths: draft };
    });
  },

  resetDraft: () => {
    set((state) => ({
      draftMonths: cloneMonths(state.serverMonths),
    }));
  },

  toggleQuarter: (quarter: number) => {
    set((state) => {
      const expanded = new Set(state.expandedQuarters);
      if (expanded.has(quarter)) {
        expanded.delete(quarter);
      } else {
        expanded.add(quarter);
      }
      return { expandedQuarters: expanded };
    });
  },

  isDirty: () => {
    const { serverMonths, draftMonths } = get();
    return !monthsEqual(serverMonths, draftMonths);
  },

  getDraftMonths: () => {
    const { draftMonths } = get();
    return Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      taxType: draftMonths[i + 1].taxType,
      rate: draftMonths[i + 1].rate ?? 0,
      vatRate: draftMonths[i + 1].vatRate ?? 0,
    }));
  },

  getQuarterValue: (quarter: number) => {
    const { draftMonths } = get();
    const [, , lastMonth] = getQuarterMonths(quarter);
    return draftMonths[lastMonth];
  },

  isQuarterMixed: (quarter: number) => {
    const { draftMonths } = get();
    const [m1, m2, m3] = getQuarterMonths(quarter);
    const a = draftMonths[m1];
    const b = draftMonths[m2];
    const c = draftMonths[m3];
    return (
      a.taxType !== b.taxType ||
      b.taxType !== c.taxType ||
      a.rate !== b.rate ||
      b.rate !== c.rate ||
      a.vatRate !== b.vatRate ||
      b.vatRate !== c.vatRate
    );
  },
}));

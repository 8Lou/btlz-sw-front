import { extractUniqueValues, extractSelectOptions } from './tableDataUtils';
import { defaultRowData } from '../ui/cells/__tests__/monthlyPlanningRowFixtures';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';

const createMockRow = (original: Partial<MonthlyPlanningRow>) => ({
  original: { ...defaultRowData, ...original },
});

describe('tableDataUtils', () => {
  describe('extractUniqueValues', () => {
    it('extracts unique values from rows', () => {
      const rows = [
        createMockRow({ abcCategory: 'A' }),
        createMockRow({ abcCategory: 'B' }),
        createMockRow({ abcCategory: 'A' }),
      ];
      const result = extractUniqueValues(rows, (r) => r.abcCategory);
      expect(result).toEqual(['A', 'B']);
    });

    it('filters out null, undefined and empty string', () => {
      const rows = [
        createMockRow({ abcCategory: 'A' }),
        createMockRow({ abcCategory: null }),
        createMockRow({ abcCategory: undefined }),
        createMockRow({ abcCategory: '' }),
      ];
      const result = extractUniqueValues(rows, (r) => r.abcCategory);
      expect(result).toEqual(['A']);
    });

    it('applies transform when provided', () => {
      const rows = [
        createMockRow({ nmId: 1 }),
        createMockRow({ nmId: 2 }),
      ];
      const result = extractUniqueValues(rows, (r) => r.nmId, (n) => `id-${n}`);
      expect(result).toEqual(['id-1', 'id-2']);
    });

    it('returns sorted values', () => {
      const rows = [
        createMockRow({ abcCategory: 'Z' }),
        createMockRow({ abcCategory: 'A' }),
        createMockRow({ abcCategory: 'M' }),
      ];
      const result = extractUniqueValues(rows, (r) => r.abcCategory);
      expect(result).toEqual(['A', 'M', 'Z']);
    });

    it('returns empty array for empty rows', () => {
      const result = extractUniqueValues([], (r) => r.abcCategory);
      expect(result).toEqual([]);
    });
  });

  describe('extractSelectOptions', () => {
    it('converts unique values to select options', () => {
      const rows = [
        createMockRow({ strategy: 'Strategy A' }),
        createMockRow({ strategy: 'Strategy B' }),
      ];
      const result = extractSelectOptions(rows, (r) => r.strategy);
      expect(result).toEqual([
        { title: 'Strategy A', value: 'Strategy A' },
        { title: 'Strategy B', value: 'Strategy B' },
      ]);
    });

    it('skips null values', () => {
      const rows = [
        createMockRow({ strategy: 'A' }),
        createMockRow({ strategy: null }),
      ];
      const result = extractSelectOptions(rows, (r) => r.strategy);
      expect(result).toEqual([{ title: 'A', value: 'A' }]);
    });

    it('returns empty array when no values', () => {
      const rows = [
        createMockRow({ strategy: null }),
        createMockRow({ strategy: '' }),
      ];
      const result = extractSelectOptions(rows, (r) => r.strategy);
      expect(result).toEqual([]);
    });
  });
});

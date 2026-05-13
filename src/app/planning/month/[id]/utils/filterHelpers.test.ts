import { getInitialFilters, filterRow } from './filterHelpers';
import { defaultRowData } from '../ui/cells/__tests__/monthlyPlanningRowFixtures';
import type { MonthlyPlanningFilters } from '../model/types';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';

describe('filterHelpers', () => {
  describe('getInitialFilters', () => {
    it('returns filters with current month', () => {
      const result = getInitialFilters();
      const expectedMonth = new Date().getMonth() + 1;
      const expectedYear = new Date().getFullYear();

      expect(result.month).toBe(expectedMonth);
      expect(result.year).toBe(expectedYear);
    });

    it('returns empty nmId array', () => {
      const result = getInitialFilters();

      expect(result.nmId).toEqual([]);
    });

    it('returns default filter values', () => {
      const result = getInitialFilters();

      expect(result.abcCategory).toBeNull();
      expect(result.strategy).toBe('');
      expect(result.fromSeasonPlan).toBeNull();
      expect(result.mainCluster).toBe('');
    });
  });

  describe('filterRow', () => {
    const baseRow: MonthlyPlanningRow = {
      ...defaultRowData,
      nmId: 12345,
      abcCategory: 'ТОП Развивать',
      strategy: 'В ТОП',
      fromSeasonPlan: false,
      mainCluster: 'Cluster A',
    };

    it('returns true when no filters applied', () => {
      const filters: MonthlyPlanningFilters = {};

      expect(filterRow(baseRow, filters)).toBe(true);
    });

    it('filters by nmId - includes row when nmId in list', () => {
      const filters: MonthlyPlanningFilters = { nmId: ['12345', '99999'] };

      expect(filterRow(baseRow, filters)).toBe(true);
    });

    it('filters by nmId - excludes row when nmId not in list', () => {
      const filters: MonthlyPlanningFilters = { nmId: ['99999', '11111'] };

      expect(filterRow(baseRow, filters)).toBe(false);
    });

    it('filters by abcCategory', () => {
      expect(filterRow(baseRow, { abcCategory: 'ТОП Развивать' })).toBe(true);
      expect(filterRow(baseRow, { abcCategory: 'Other' })).toBe(false);
    });

    it('filters by strategy', () => {
      expect(filterRow(baseRow, { strategy: 'В ТОП' })).toBe(true);
      expect(filterRow(baseRow, { strategy: 'Other' })).toBe(false);
    });

    it('filters by fromSeasonPlan true - excludes row without fromSeasonPlan', () => {
      expect(filterRow(baseRow, { fromSeasonPlan: true })).toBe(false);
    });

    it('filters by fromSeasonPlan true - includes row with fromSeasonPlan', () => {
      const rowWithSeason = { ...baseRow, fromSeasonPlan: true };

      expect(filterRow(rowWithSeason, { fromSeasonPlan: true })).toBe(true);
    });

    it('filters by fromSeasonPlan false - excludes row with fromSeasonPlan', () => {
      const rowWithSeason = { ...baseRow, fromSeasonPlan: true };

      expect(filterRow(rowWithSeason, { fromSeasonPlan: false })).toBe(false);
    });

    it('filters by mainCluster', () => {
      expect(filterRow(baseRow, { mainCluster: 'Cluster A' })).toBe(true);
      expect(filterRow(baseRow, { mainCluster: 'Cluster B' })).toBe(false);
    });

    it('handles row with null mainCluster', () => {
      const rowNoCluster = { ...baseRow, mainCluster: null };

      expect(filterRow(rowNoCluster, { mainCluster: '' })).toBe(true);
      expect(filterRow(rowNoCluster, { mainCluster: 'Cluster A' })).toBe(false);
    });

    it('handles strategy null in row', () => {
      const rowNullStrategy = { ...baseRow, strategy: null };

      expect(filterRow(rowNullStrategy, { strategy: '' })).toBe(true);
    });

    it('combines multiple filters', () => {
      const filters: MonthlyPlanningFilters = {
        nmId: ['12345'],
        abcCategory: 'ТОП Развивать',
        strategy: 'В ТОП',
      };

      expect(filterRow(baseRow, filters)).toBe(true);
    });

    it('returns false when any filter does not match', () => {
      const filters: MonthlyPlanningFilters = {
        nmId: ['12345'],
        abcCategory: 'ТОП Развивать',
        strategy: 'Other',
      };

      expect(filterRow(baseRow, filters)).toBe(false);
    });
  });
});

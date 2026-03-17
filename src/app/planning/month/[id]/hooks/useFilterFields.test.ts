import { renderHook } from '@testing-library/react';
import { useFilterFields } from './useFilterFields';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';
import { defaultRowData } from '../ui/cells/__tests__/monthlyPlanningRowFixtures';

describe('useFilterFields', () => {
  it('extracts nmId values sorted numerically', () => {
    const data: MonthlyPlanningRow[] = [
      { ...defaultRowData, nmId: 999, abcCategory: 'A', strategy: null, mainCluster: null },
      { ...defaultRowData, nmId: 1, abcCategory: 'B', strategy: null, mainCluster: null },
      { ...defaultRowData, nmId: 42, abcCategory: 'A', strategy: null, mainCluster: null },
    ];
    const { result } = renderHook(() => useFilterFields(data));
    expect(result.current.nmId).toEqual(['1', '42', '999']);
  });

  it('extracts abcCategory as select options', () => {
    const data: MonthlyPlanningRow[] = [
      { ...defaultRowData, nmId: 1, abcCategory: 'ТОП', strategy: null, mainCluster: null },
      { ...defaultRowData, nmId: 2, abcCategory: 'Развивать', strategy: null, mainCluster: null },
    ];
    const { result } = renderHook(() => useFilterFields(data));
    expect(result.current.abcCategory).toEqual(
      expect.arrayContaining([
        { title: 'Развивать', value: 'Развивать' },
        { title: 'ТОП', value: 'ТОП' },
      ]),
    );
  });

  it('extracts strategy options', () => {
    const data: MonthlyPlanningRow[] = [
      { ...defaultRowData, nmId: 1, abcCategory: 'A', strategy: 'В ТОП', mainCluster: null },
      { ...defaultRowData, nmId: 2, abcCategory: 'A', strategy: 'Стабильно', mainCluster: null },
    ];
    const { result } = renderHook(() => useFilterFields(data));
    expect(result.current.strategy).toHaveLength(2);
    expect(result.current.strategy.map((s) => s.value)).toEqual(
      expect.arrayContaining(['В ТОП', 'Стабильно']),
    );
  });

  it('extracts mainCluster options', () => {
    const data: MonthlyPlanningRow[] = [
      { ...defaultRowData, nmId: 1, abcCategory: 'A', strategy: null, mainCluster: 'Cluster A' },
      { ...defaultRowData, nmId: 2, abcCategory: 'A', strategy: null, mainCluster: 'Cluster B' },
    ];
    const { result } = renderHook(() => useFilterFields(data));
    expect(result.current.mainCluster).toHaveLength(2);
    expect(result.current.mainCluster.map((c) => c.value)).toEqual(
      expect.arrayContaining(['Cluster A', 'Cluster B']),
    );
  });

  it('excludes null and empty values for abcCategory', () => {
    const data: MonthlyPlanningRow[] = [
      { ...defaultRowData, nmId: 1, abcCategory: 'A', strategy: null, mainCluster: null },
      { ...defaultRowData, nmId: 2, abcCategory: null, strategy: '', mainCluster: null },
    ];
    const { result } = renderHook(() => useFilterFields(data));
    expect(result.current.abcCategory).toEqual([{ title: 'A', value: 'A' }]);
  });

  it('uses STRATEGY_OPTIONS fallback when no strategy in data', () => {
    const data: MonthlyPlanningRow[] = [
      { ...defaultRowData, nmId: 1, abcCategory: 'A', strategy: null, mainCluster: null },
    ];
    const { result } = renderHook(() => useFilterFields(data));
    expect(result.current.strategy).toEqual(
      expect.arrayContaining([
        { title: 'В ТОП', value: 'В ТОП' },
        { title: 'Распродажа', value: 'Распродажа' },
      ]),
    );
    expect(result.current.strategy).toHaveLength(2);
  });

  it('extracts mainCluster options from clusters when mainCluster is null', () => {
    const data: MonthlyPlanningRow[] = [
      {
        ...defaultRowData,
        nmId: 1,
        abcCategory: 'A',
        strategy: null,
        mainCluster: null,
        clusters: ['трусы женские', 'трусы набор'],
      },
    ];
    const { result } = renderHook(() => useFilterFields(data));
    expect(result.current.mainCluster.map((c) => c.value)).toEqual(
      expect.arrayContaining(['трусы женские', 'трусы набор']),
    );
    expect(result.current.mainCluster).toHaveLength(2);
  });
});

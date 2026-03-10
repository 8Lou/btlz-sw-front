import { renderHook } from '@testing-library/react';
import {
  getCoreRowModel,
  useReactTable,
  createColumnHelper,
  type ColumnDef,
} from '@tanstack/react-table';
import { useFilterFields } from './useFilterFields';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';
import { defaultRowData } from '../ui/cells/__tests__/monthlyPlanningRowFixtures';

const columnHelper = createColumnHelper<MonthlyPlanningRow>();

const columns: ColumnDef<MonthlyPlanningRow, unknown>[] = [
  columnHelper.accessor('nmId', {}),
  columnHelper.accessor('abcCategory', {}),
  columnHelper.accessor('strategy', {}),
  columnHelper.accessor('mainCluster', {}),
];

function useFilterFieldsWithTable(data: MonthlyPlanningRow[]) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });
  return useFilterFields(table);
}

describe('useFilterFields', () => {
  it('extracts nmId values sorted numerically', () => {
    const data: MonthlyPlanningRow[] = [
      { ...defaultRowData, nmId: 999, abcCategory: 'A', strategy: null, mainCluster: null },
      { ...defaultRowData, nmId: 1, abcCategory: 'B', strategy: null, mainCluster: null },
      { ...defaultRowData, nmId: 42, abcCategory: 'A', strategy: null, mainCluster: null },
    ];
    const { result } = renderHook(() => useFilterFieldsWithTable(data));
    expect(result.current.nmId).toEqual(['1', '42', '999']);
  });

  it('extracts abcCategory as select options', () => {
    const data: MonthlyPlanningRow[] = [
      { ...defaultRowData, nmId: 1, abcCategory: 'ТОП', strategy: null, mainCluster: null },
      { ...defaultRowData, nmId: 2, abcCategory: 'Развивать', strategy: null, mainCluster: null },
    ];
    const { result } = renderHook(() => useFilterFieldsWithTable(data));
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
    const { result } = renderHook(() => useFilterFieldsWithTable(data));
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
    const { result } = renderHook(() => useFilterFieldsWithTable(data));
    expect(result.current.mainCluster).toHaveLength(2);
    expect(result.current.mainCluster.map((c) => c.value)).toEqual(
      expect.arrayContaining(['Cluster A', 'Cluster B']),
    );
  });

  it('excludes null and empty values', () => {
    const data: MonthlyPlanningRow[] = [
      { ...defaultRowData, nmId: 1, abcCategory: 'A', strategy: null, mainCluster: null },
      { ...defaultRowData, nmId: 2, abcCategory: null, strategy: '', mainCluster: null },
    ];
    const { result } = renderHook(() => useFilterFieldsWithTable(data));
    expect(result.current.abcCategory).toEqual([{ title: 'A', value: 'A' }]);
    expect(result.current.strategy).toEqual([]);
  });
});

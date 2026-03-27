import { getUnitData } from '@/api';
import { useWorkspace, Workspace } from '@/contexts/WorkspaceContext';
import { Sort } from '@/shared/types/enums';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { UnitRow } from './UnitRow';
import type { filterFields, frontFilters, frontSort } from './filter.types';
import { useUnitFilterOptions } from './useUnitFilterOptions';

export const defaultItemsLength = 10;
export const initialLoadItems = 2000;
export const loadMoreItems = 5;

const getDataRq = async (
  workspace: Workspace | null,
  sid: string,
  from: number,
  to: number,
  curFilters: frontFilters,
  filterFields: filterFields,
  sort: frontSort,
) => {
  if (!workspace) {
    throw new Error('Workspace is not available');
  }
  const updatedFilters = {
    ...curFilters,
  };
  return await getUnitData(workspace.id, sid ? [sid] : [], from, to, updatedFilters, sort);
};

export function useUnitTableData(
  revalidationFlag: boolean,
  curFilters: frontFilters,
  curSortValue: string,
  curSort: boolean,
  onFiltersLoaded: () => void,
  selectedCabinetSid?: string,
  filterFieldsRevalidationFlag?: boolean,
) {
  const [unitData, setUnitData] = useState<UnitRow[]>([]);
  const [isLoadingUnit, setIsLoadingUnit] = useState(false);
  const indexRef = useRef<number>(0);
  const [curIndex, setCurIndex] = useState(0);
  const [totalData, setTotalData] = useState(0);
  const currentPageRef = useRef<number>(1);
  const { workspace } = useWorkspace();
  const { filterFields, isLoadingFilters } = useUnitFilterOptions({
    workspace,
    curFilters,
    onFiltersLoaded,
    filterFieldsRevalidationFlag,
  });
  const filterFieldsRef = useRef<filterFields>(filterFields);

  useEffect(() => {
    filterFieldsRef.current = filterFields;
  }, [filterFields]);

  useEffect(() => {
    if (!workspace) {
      return;
    }

    setIsLoadingUnit(true);
    currentPageRef.current = 1;
    const getData = async () => {
      const res = await getDataRq(
        workspace,
        selectedCabinetSid || '',
        1,
        initialLoadItems,
        curFilters,
        filterFieldsRef.current,
        {
          field: curSortValue,
          direction: curSort ? Sort.DESC : Sort.ASC,
        },
      );
      setUnitData(res.data);
      setTotalData((res as unknown as { pagination: { total: number } }).pagination.total);
      setIsLoadingUnit(false);
    };
    getData();
  }, [workspace, revalidationFlag, curSort, curSortValue, curFilters, selectedCabinetSid]);

  const enrichPageData = async (idx: number) => {
    if (!workspace) {
      return;
    }
    setIsLoadingUnit(true);
    setCurIndex(idx);
    indexRef.current = idx;

    currentPageRef.current += 1;
    try {
      const res = await getDataRq(
        workspace,
        selectedCabinetSid || '',
        currentPageRef.current,
        loadMoreItems,
        curFilters,
        filterFieldsRef.current,
        {
          field: curSortValue,
          direction: curSort ? Sort.DESC : Sort.ASC,
        },
      );

      setUnitData((prev) => {
        const newData = [...prev, ...res.data];
        return newData;
      });
    } catch (error) {
      console.error('[enrichPageData] Error loading data:', error);
    } finally {
      setIsLoadingUnit(false);
    }
  };

  const updateRow = (updatedRow: UnitRow) => {
    setUnitData((prev) => {
      const index = prev.findIndex((row) => row.nmId === updatedRow.nmId);
      if (index === -1) {
        return prev;
      }
      const newData = [...prev];
      newData[index] = updatedRow;
      return newData;
    });
  };

  const patchRow = useCallback((nmId: string | number, patch: Record<string, unknown>) => {
    setUnitData((prev) => {
      const nmIdStr = String(nmId);
      const index = prev.findIndex((row) => String(row.nmId) === nmIdStr);
      if (index === -1) return prev;

      const updated = { ...prev[index], ...patch } as UnitRow;
      const newData = [...prev];
      newData[index] = updated;
      return newData;
    });
  }, []);

  return {
    unitData,
    setUnitData,
    enrichPageData,
    isLoadingUnit,
    curIndex,
    setIsLoadingUnit,
    setCurIndex,
    updateRow,
    patchRow,
    filterFields,
    totalData,
    isLoadingFilters,
  };
}

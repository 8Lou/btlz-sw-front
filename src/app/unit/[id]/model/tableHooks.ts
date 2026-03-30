import { getUnitData } from '@/api';
import { useWorkspace, Workspace } from '@/contexts/WorkspaceContext';
import { Sort } from '@/shared/types/enums';
import { RefObject, useCallback, useEffect, useRef, useState } from 'react';
import type { UnitRow } from './UnitRow';
import type { filterFields, frontFilters, frontSort } from './filter.types';
import { useUnitFilterOptions } from './useUnitFilterOptions';

export const defaultItemsLength = 10;
export const initialLoadItems = 20;
export const loadMoreItems = 20;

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
  scrollContainerRef?: RefObject<HTMLDivElement | null>,
) {
  const [unitData, setUnitData] = useState<UnitRow[]>([]);
  const [isLoadingUnit, setIsLoadingUnit] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [totalData, setTotalData] = useState(0);
  const currentPageRef = useRef<number>(1);
  const requestIdRef = useRef(0);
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

    const requestId = ++requestIdRef.current;
    setIsLoadingUnit(true);
    setIsLoadingMore(false);
    currentPageRef.current = 1;
    scrollContainerRef?.current?.scrollTo({ top: 0, behavior: 'instant' });
    const getData = async () => {
      try {
        // TODO: изменить структуру параметров функции на объект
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

        if (requestId !== requestIdRef.current) {
          return;
        }

        setUnitData(res.data);
        setTotalData(res.pagination.total);
      } catch (error) {
        console.error('[useUnitTableData] Error loading initial data:', error);
        if (requestId === requestIdRef.current) {
          setUnitData([]);
          setTotalData(0);
        }
      } finally {
        if (requestId === requestIdRef.current) {
          setIsLoadingUnit(false);
        }
      }
    };
    getData();
  }, [
    workspace,
    revalidationFlag,
    curSort,
    curSortValue,
    curFilters,
    selectedCabinetSid,
    scrollContainerRef,
  ]);

  const hasMore = unitData.length < totalData;

  const enrichPageData = useCallback(async () => {
    if (!workspace || isLoadingUnit || isLoadingMore || unitData.length >= totalData) {
      return;
    }

    const requestId = requestIdRef.current;
    setIsLoadingMore(true);

    const nextPage = currentPageRef.current + 1;
    try {
      // TODO: изменить структуру параметров функции на объект
      const res = await getDataRq(
        workspace,
        selectedCabinetSid || '',
        nextPage,
        loadMoreItems,
        curFilters,
        filterFieldsRef.current,
        {
          field: curSortValue,
          direction: curSort ? Sort.DESC : Sort.ASC,
        },
      );

      if (requestId !== requestIdRef.current) {
        return;
      }

      setUnitData((prev) => {
        const existingIds = new Set(prev.map((row) => String(row.nmId)));
        const newRows = res.data.filter((row) => !existingIds.has(String(row.nmId)));
        return [...prev, ...newRows];
      });
      setTotalData(res.pagination.total);
      currentPageRef.current = nextPage;
    } catch (error) {
      console.error('[enrichPageData] Error loading data:', error);
    } finally {
      if (requestId === requestIdRef.current) {
        setIsLoadingMore(false);
      }
    }
  }, [
    workspace,
    isLoadingUnit,
    isLoadingMore,
    unitData.length,
    totalData,
    selectedCabinetSid,
    curFilters,
    curSortValue,
    curSort,
  ]);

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
    isLoadingMore,
    hasMore,
    setIsLoadingUnit,
    updateRow,
    patchRow,
    filterFields,
    totalData,
    isLoadingFilters,
  };
}

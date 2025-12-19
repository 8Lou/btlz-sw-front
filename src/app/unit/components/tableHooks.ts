import { useEffect, useRef, useState } from 'react';
import { Row } from '@/components/baseTable/types';
import { getFilterFields, getUnitData } from '@/api/api';
import { useWorkspace, Workspace } from '@/contexts/WorkspaceContext';
import { filterFields, frontFilters, frontSort } from '@/app/unit/types';
import { DESC_ASC } from '@/shared/types/types';

export const defaultItemsLength = 10;
export const initialLoadItems = 20;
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
    nmId: filterFields.nmId.map((el) => el.value).filter((el) => !curFilters.nmId.includes(el)),
  };
  return await getUnitData<{ data: Row[] }>(
    workspace.id,
    sid ? [sid] : [],
    from,
    to,
    updatedFilters,
    sort,
  );
};

export function UseUnitTableData(
  revalidationFlag: boolean,
  curFilters: frontFilters,
  curSortValue: string,
  curSort: boolean,
  selectedCabinetSid?: string,
) {
  const [unitData, setUnitData] = useState<Row[]>([]);
  const [isLoadingUnit, setIsLoadingUnit] = useState(false);
  const indexRef = useRef<number>(0);
  const [curIndex, setCurIndex] = useState(0);
  const [totalData, setTotalData] = useState(0);
  const currentPageRef = useRef<number>(1);
  const [filterFields, setFilterFields] = useState<filterFields>({
    nmId: [],
    vendorCode: [],
    brand: [],
    subjectName: [],
    tags: [],
    gluing: [],
  });
  const filterFieldsRef = useRef<filterFields>(filterFields);

  useEffect(() => {
    filterFieldsRef.current = filterFields;
  }, [filterFields]);

  const { workspace } = useWorkspace();

  useEffect(() => {
    if (!workspace) {
      return;
    }
    setIsLoadingUnit(true);
    currentPageRef.current = 1;
    const getData = async () => {
      const res = await getDataRq(workspace, selectedCabinetSid || '', 1, initialLoadItems, curFilters, filterFieldsRef.current, {
        field: curSortValue,
        direction: curSort ? DESC_ASC.DESC : DESC_ASC.ASC,
      });
      setUnitData(res.data);
      setTotalData((res as unknown as { pagination: { total: number } }).pagination.total);
      setIsLoadingUnit(false);
    };
    getData();
  }, [
    workspace,
    revalidationFlag,
    curSort,
    curSortValue,
    curFilters,
    selectedCabinetSid,
  ]);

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
          direction: curSort ? DESC_ASC.DESC : DESC_ASC.ASC,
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

  useEffect(() => {
    const getFilters = async () => {
      if (!workspace) {
        return;
      }
      const res = await getFilterFields(workspace.id);
      if (!res || !res.filters.length) {
        return;
      }
      setFilterFields({
        nmId: res.filters.find((filter) => filter?.type === 'nmId')!.values,
        vendorCode: res.filters.find((filter) => filter?.type === 'vendorCode')!.values,
        brand: res.filters.find((filter) => filter?.type === 'tradeMark')!.values,
        subjectName: res.filters.find((filter) => filter?.type === 'category')!.values,
        tags: res.filters.find((filter) => filter?.type === 'tag')!.values,
        gluing: res.filters.find((filter) => filter?.type === 'splice')!.values,
      });
    };
    getFilters();
  }, [workspace]);

  return {
    unitData,
    setUnitData,
    enrichPageData,
    isLoadingUnit,
    curIndex,
    setIsLoadingUnit,
    setCurIndex,
    filterFields,
    totalData,
  };
}

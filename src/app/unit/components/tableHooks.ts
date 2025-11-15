import { useEffect, useRef, useState } from 'react';
import { Row } from '@/components/baseTable/types';
import { getFilterFields, getUnitData } from '@/api/api';
import { defaultItemsLength } from '@/app/unit/components/UnitMain';
import { useWorkspace, Workspace } from '@/contexts/WorkspaceContext';
import { filterFields, frontFilters } from '@/app/unit/components/unitTypes';

const getDataRq = async (
  workspace: Workspace,
  sid: string,
  from: number,
  to: number,
  curFilters: frontFilters,
  filterFields: filterFields,
) => {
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
  const [filterFields, setFilterFields] = useState<filterFields>({
    nmId: [],
    vendorCode: [],
    brand: [],
    subjectName: [],
    tags: [],
    gluing: [],
  });

  const { workspace } = useWorkspace();

  useEffect(() => {
    if (!workspace) {
      return;
    }
    setIsLoadingUnit(true);
    const getData = async () => {
      const res = await getDataRq(
        workspace,
        selectedCabinetSid || '',
        0,
        indexRef.current + defaultItemsLength - (!indexRef.current ? 0 : 1),
        curFilters,
        filterFields,
      );
      setUnitData(res.data);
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
    filterFields,
  ]);

  const enrichPageData = async (idx: number) => {
    setIsLoadingUnit(true);
    setCurIndex(idx);
    indexRef.current = idx;
    if (!workspace || isLoadingUnit) {
      return;
    }
    const res = await getDataRq(
      workspace,
      selectedCabinetSid || '',
      Math.ceil(idx / defaultItemsLength),
      defaultItemsLength,
      curFilters,
      filterFields,
    );
    setUnitData([...unitData, ...res.data]);
    setIsLoadingUnit(false);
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
        // vendorCode: res.filters.vendorCode,
        // brand: res.filters.brand,
        // subjectName: res.filters.subjectName,
        // tags: res.filters.tags,
      });
    };
    getFilters();
  }, [workspace]);

  return {
    unitData,
    enrichPageData,
    isLoadingUnit,
    curIndex,
    setIsLoadingUnit,
    setCurIndex,
    filterFields,
  };
}

import { getUnitFilterOptions } from '@/api/api';
import type { Workspace } from '@/contexts/WorkspaceContext';
import { useEffect, useRef, useState } from 'react';
import type { filterFields, frontFilters } from './filter.types';
import { buildSlFiltersForOptions, mapUnitOptionsToFilterFields } from './utils';

const emptyFilterFields = (): filterFields => ({
  nmId: [],
  vendorCode: [],
  brand: [],
  subjectName: [],
  tags: [],
  gluing: [],
  cabinet: [],
  abc: [],
});

interface Params {
  workspace: Workspace | null;
  curFilters: frontFilters;
  onFiltersLoaded: () => void;
  filterFieldsRevalidationFlag?: boolean;
}

export function useUnitFilterOptions({
  workspace,
  curFilters,
  onFiltersLoaded,
  filterFieldsRevalidationFlag,
}: Params) {
  const [filterFields, setFilterFields] = useState<filterFields>(emptyFilterFields);
  const [isLoadingFilters, setIsLoadingFilters] = useState(false);
  const didInitFiltersRef = useRef(false);
  const requestSeq = useRef(0);

  useEffect(() => {
    if (!workspace) return;

    const seq = ++requestSeq.current;

    void (async () => {
      try {
        setIsLoadingFilters(true);
        const res = await getUnitFilterOptions(workspace.id, buildSlFiltersForOptions(curFilters));

        if (seq !== requestSeq.current) return;

        const newFilterFields = mapUnitOptionsToFilterFields(res.options ?? {});

        setFilterFields(newFilterFields);

        if (!didInitFiltersRef.current) {
          didInitFiltersRef.current = true;
          onFiltersLoaded();
        }
      } catch (error) {
        if (seq !== requestSeq.current) return;

        console.error('[useUnitFilterOptions] Error fetching filter options:', error);
      } finally {
        if (seq === requestSeq.current) {
          setIsLoadingFilters(false);
        }
      }
    })();
  }, [workspace, curFilters, filterFieldsRevalidationFlag, onFiltersLoaded]);

  return { filterFields, isLoadingFilters };
}

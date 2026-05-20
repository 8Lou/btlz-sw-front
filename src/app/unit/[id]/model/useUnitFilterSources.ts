import { getUnitFilterOptions } from '@/api/api';
import type { Workspace } from '@/contexts/WorkspaceContext';
import type { FilterSource } from '@/features/filter-controller';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  filterFieldsToSources,
  filterSourcesToApiFilters,
  mapUnitOptionsToFilterFields,
} from './utils';

interface Params {
  workspace: Workspace | null;
  revalidationFlag: boolean;
  enabled?: boolean;
}

interface Result {
  filtersData: FilterSource[] | undefined;
  appliedFiltersData: FilterSource[] | undefined;
  onCategoryFiltersChange: (resolved: Record<string, string[]> | null) => void;
}

export function useUnitFilterSources({
  workspace,
  revalidationFlag,
  enabled = true,
}: Params): Result {
  const [filtersData, setFiltersData] = useState<FilterSource[] | undefined>();
  const [appliedFiltersData, setAppliedFiltersData] = useState<FilterSource[] | undefined>();
  const categoryAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!workspace || !enabled) {
      categoryAbortRef.current?.abort();
      setFiltersData(undefined);
      setAppliedFiltersData(undefined);

      return;
    }

    const controller = new AbortController();

    getUnitFilterOptions(workspace.id, {}, controller.signal)
      .then((res) =>
        setFiltersData(filterFieldsToSources(mapUnitOptionsToFilterFields(res.options ?? {}))),
      )
      .catch((err) => {
        if (err.name === 'AbortError') return;

        setFiltersData(undefined);
      });

    return () => controller.abort();
  }, [workspace, revalidationFlag, enabled]);

  useEffect(() => () => categoryAbortRef.current?.abort(), []);

  const onCategoryFiltersChange = useCallback(
    (resolved: Record<string, string[]> | null) => {
      if (!workspace || !enabled) return;

      categoryAbortRef.current?.abort();

      if (!resolved) {
        setAppliedFiltersData(undefined);

        return;
      }

      const controller = new AbortController();

      categoryAbortRef.current = controller;

      getUnitFilterOptions(workspace.id, filterSourcesToApiFilters(resolved), controller.signal)
        .then((res) =>
          setAppliedFiltersData(
            filterFieldsToSources(mapUnitOptionsToFilterFields(res.options ?? {})),
          ),
        )
        .catch((err) => {
          if (err.name === 'AbortError') return;

          setAppliedFiltersData(undefined);
        });
    },
    [workspace, enabled],
  );

  return { filtersData, appliedFiltersData, onCategoryFiltersChange };
}

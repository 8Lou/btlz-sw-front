import { useCallback, useEffect, useMemo } from 'react';
import type { WbJamFilterValueDto } from '@/api/model/wb-jam.types';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';
import { useFilterController } from '@/features/filter-controller/model/useFilterController';
import type { FilterPopoverRenderContext } from '@/shared/ui/filter-popover/FilterPopoverTrigger';
import { useJamProductSelectorStore } from './jamProductSelectorStore';

export function useJamProductSelector(): {
  filterProps: ReturnType<typeof useFilterController>['filterProps'];
  onFilterApply: (ctx: FilterPopoverRenderContext) => void;
  onFilterReset: (ctx: FilterPopoverRenderContext) => void;
  productPreview: WbJamFilterValueDto | null;
  filterOpen: boolean;
  onFilterOpenChange: (next: boolean) => void;
} {
  const workspaceId = useWorkspaceId();
  const storeWorkspaceId = useJamProductSelectorStore((state) => state.workspaceId);
  const filtersResponse = useJamProductSelectorStore((state) => state.filtersResponse);
  const appliedFiltersResponse = useJamProductSelectorStore(
    (state) => state.appliedFiltersResponse,
  );
  const filterOpen = useJamProductSelectorStore((state) => state.filterOpen);
  const setFilterOpen = useJamProductSelectorStore((state) => state.setFilterOpen);
  const setWorkspaceId = useJamProductSelectorStore((state) => state.setWorkspaceId);
  const loadInitialFilters = useJamProductSelectorStore((state) => state.loadInitialFilters);
  const applyResolvedFilters = useJamProductSelectorStore((state) => state.applyResolvedFilters);

  useEffect(() => {
    setWorkspaceId(workspaceId);

    if (!workspaceId) {
      return;
    }

    if (storeWorkspaceId === workspaceId && filtersResponse) {
      return;
    }

    loadInitialFilters(workspaceId).catch((error) => {
      console.error(error);
    });
  }, [workspaceId, storeWorkspaceId, filtersResponse, setWorkspaceId, loadInitialFilters]);

  const handleCategoryFiltersChange = useCallback(
    (resolved: Record<string, string[]> | null) => {
      if (!workspaceId) return;
      applyResolvedFilters(workspaceId, resolved).catch((error) => {
        console.error(error);
      });
    },
    [workspaceId, applyResolvedFilters],
  );

  const selectedNmIdsSeed = useMemo(() => {
    const value = filtersResponse?.filters.find((filter) => filter.type === 'nmId')?.values[0]
      ?.value;
    return value ? [value] : [];
  }, [filtersResponse]);

  const { filterProps, persist, reset, selectedNmId } = useFilterController({
    filterSources: filtersResponse?.filters,
    skuFilterSources: appliedFiltersResponse?.filters ?? filtersResponse?.filters,
    onCategoryFiltersChange: handleCategoryFiltersChange,
    isSingleSelect: true,
    selectedNmIdsSeed,
    applySeedWhileActive: true,
  });

  const productPreview = useMemo(() => {
    if (!selectedNmId) return null;
    const nmIdFilter = (appliedFiltersResponse ?? filtersResponse)?.filters.find(
      (filter) => filter.type === 'nmId',
    );
    return nmIdFilter?.values.find((value) => value.value === selectedNmId) ?? null;
  }, [selectedNmId, appliedFiltersResponse, filtersResponse]);

  const onFilterApply = useCallback(
    (ctx: FilterPopoverRenderContext) => {
      persist();
      ctx.close();
    },
    [persist],
  );

  const onFilterReset = useCallback(
    (ctx: FilterPopoverRenderContext) => {
      reset();
      ctx.close();
    },
    [reset],
  );

  return {
    filterProps,
    onFilterApply,
    onFilterReset,
    productPreview,
    filterOpen,
    onFilterOpenChange: setFilterOpen,
  };
}

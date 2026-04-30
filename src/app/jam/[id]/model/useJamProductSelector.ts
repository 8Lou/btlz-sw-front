import { useCallback, useEffect, useMemo, useRef } from 'react';
import type { WbJamFiltersResponseDto, WbJamFilterValueDto } from '@/api/model/wb-jam.types';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';
import { useFilterController } from '@/features/filter-controller/model/useFilterController';
import type { FilterPopoverRenderContext } from '@/shared/ui/filter-popover/FilterPopoverTrigger';
import { useJamProductSelectorStore } from './jamProductSelectorStore';
import { useRequestErrorToast } from '@/hooks/useRequestErrorToast';

function findNmIdPreview(
  filtersResponse: WbJamFiltersResponseDto | null,
  nmId: string,
): WbJamFilterValueDto | null {
  const nmIdFilter = filtersResponse?.filters.find((filter) => filter.type === 'nmId');
  return nmIdFilter?.values.find((value) => value.value === nmId) ?? null;
}

export function useJamProductSelector(): {
  filterProps: ReturnType<typeof useFilterController>['filterProps'];
  onFilterApply: (ctx: FilterPopoverRenderContext) => void;
  onFilterReset: (ctx: FilterPopoverRenderContext) => void;
  productPreview: WbJamFilterValueDto | null;
  filterOpen: boolean;
  onFilterOpenChange: (next: boolean) => void;
} {
  const workspaceId = useWorkspaceId();
  const handleRequestError = useRequestErrorToast();
  const storeWorkspaceId = useJamProductSelectorStore((state) => state.workspaceId);
  const filtersResponse = useJamProductSelectorStore((state) => state.filtersResponse);
  const appliedFiltersResponse = useJamProductSelectorStore(
    (state) => state.appliedFiltersResponse,
  );
  const filterOpen = useJamProductSelectorStore((state) => state.filterOpen);
  const storeSelectedNmId = useJamProductSelectorStore((state) => state.selectedNmId);
  const setFilterOpen = useJamProductSelectorStore((state) => state.setFilterOpen);
  const setWorkspaceId = useJamProductSelectorStore((state) => state.setWorkspaceId);
  const setSelectedNmId = useJamProductSelectorStore((state) => state.setSelectedNmId);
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
      handleRequestError(error, 'Не удалось загрузить товары джема');
    });
  }, [
    workspaceId,
    storeWorkspaceId,
    filtersResponse,
    setWorkspaceId,
    loadInitialFilters,
    handleRequestError,
  ]);

  const handleCategoryFiltersChange = useCallback(
    (resolved: Record<string, string[]> | null) => {
      if (!workspaceId) return;
      applyResolvedFilters(workspaceId, resolved).catch((error) => {
        handleRequestError(error, 'Не удалось применить фильтры джема');
      });
    },
    [workspaceId, applyResolvedFilters, handleRequestError],
  );

  const selectedNmIdsSeed = useMemo(() => {
    return storeSelectedNmId ? [storeSelectedNmId] : [];
  }, [storeSelectedNmId]);

  const {
    filterProps,
    persist,
    reset,
    selectedNmId: controllerSelectedNmId,
    getSelectedNmId,
  } = useFilterController({
    filterSources: filtersResponse?.filters,
    skuFilterSources: appliedFiltersResponse?.filters ?? filtersResponse?.filters,
    onCategoryFiltersChange: handleCategoryFiltersChange,
    isSingleSelect: true,
    selectedNmIdsSeed,
    applySeedWhileActive: filterOpen,
  });

  const previewNmId = filterOpen
    ? (controllerSelectedNmId ?? storeSelectedNmId)
    : storeSelectedNmId;
  const cachedPreviewRef = useRef<WbJamFilterValueDto | null>(null);

  const productPreview = useMemo(() => {
    if (!previewNmId) {
      cachedPreviewRef.current = null;
      return null;
    }

    const nextPreview =
      findNmIdPreview(appliedFiltersResponse, previewNmId) ??
      findNmIdPreview(filtersResponse, previewNmId) ??
      (cachedPreviewRef.current?.value === previewNmId ? cachedPreviewRef.current : null);

    if (nextPreview) {
      cachedPreviewRef.current = nextPreview;
    }

    return nextPreview;
  }, [previewNmId, appliedFiltersResponse, filtersResponse]);

  const onFilterApply = useCallback(
    (ctx: FilterPopoverRenderContext) => {
      persist();
      setSelectedNmId(getSelectedNmId() ?? null);
      ctx.close();
    },
    [getSelectedNmId, persist, setSelectedNmId],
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

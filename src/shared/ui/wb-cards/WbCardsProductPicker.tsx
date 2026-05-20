'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import clsx from 'clsx';
import { PlusIcon } from '@/icons';
import { getWbCardsFilterOptions, searchWbCards } from '@/api/api';
import type {
  WbCardsFilterGroup,
  WbCardsSearchFilter,
  WbCardsSearchRequest,
} from '@/api/model/wb-cards.types';
import type { ProductSelectItem } from '@/shared/ui/product-select/types';
import type { FilterSource } from '@/features/filter-controller';
import { useFilterController } from '@/features/filter-controller';
import { FilterPopoverTrigger, FilterPopoverContent } from '@/shared/ui/filter-popover';
import type { FilterPopoverRenderContext } from '@/shared/ui/filter-popover/FilterPopoverTrigger';

interface Props {
  workspaceId: number | null;
  selectedNmId: number | null;
  onSelect: (nmId: number) => void;
  error?: boolean;
}

function wbFiltersApiToFilterSources(filters: WbCardsFilterGroup[]): FilterSource[] {
  return filters.map((filter) => ({
    label: filter.label,
    type: filter.type,
    values: filter.values.map((value) => ({ title: value.title, value: value.value })),
  }));
}

function wbCardPreviewBase(item: ProductSelectItem) {
  const trimmed = item.basket?.trim() ?? '';

  return trimmed.length > 0 ? trimmed : undefined;
}

function wbCardsToFilterSources(items: ProductSelectItem[]): FilterSource[] {
  return [
    {
      label: 'Артикул',
      type: 'nmId',
      values: items.map((item) => ({
        title: item.title || String(item.nmId),
        value: String(item.nmId),
        vendorCode: item.vendorCode ?? '',
        imageUrl: wbCardPreviewBase(item),
      })),
    },
  ];
}

function combineFilterSources(dimensions?: FilterSource[], items?: ProductSelectItem[]) {
  const nmIds = items?.length ? wbCardsToFilterSources(items) : wbCardsToFilterSources([]);

  return [...(dimensions ?? []), ...nmIds];
}

function resolvedFiltersToSearchBody(resolved: Record<string, string[]>): WbCardsSearchRequest {
  const filters: WbCardsSearchFilter[] = [];

  for (const [type, values] of Object.entries(resolved)) {
    if (type === 'nmId') continue;

    if (values?.length) {
      filters.push({ type, values: [...values] });
    }
  }

  return { sids: [], filters };
}

export const WbCardsProductPicker = ({
  workspaceId,
  selectedNmId,
  onSelect,
  error = false,
}: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const [dimensions, setDimensions] = useState<FilterSource[] | undefined>();
  const [wbItems, setWbItems] = useState<ProductSelectItem[]>([]);
  const [appliedWbItems, setAppliedWbItems] = useState<ProductSelectItem[] | undefined>();

  useEffect(() => {
    if (!workspaceId || !isOpen) return;

    let cancelled = false;

    Promise.all([
      getWbCardsFilterOptions(workspaceId),
      searchWbCards(workspaceId, { sids: [], filters: [] }),
    ])
      .then(([filtersRes, cardsRes]) => {
        if (cancelled) return;

        setDimensions(wbFiltersApiToFilterSources(filtersRes.filters ?? []));
        setWbItems(cardsRes.items ?? []);
        setAppliedWbItems(undefined);
      })
      .catch(() => {
        if (!cancelled) {
          setDimensions(undefined);
          setWbItems([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [workspaceId, isOpen]);

  const handleCategoryFiltersChange = useCallback(
    (resolved: Record<string, string[]> | null) => {
      if (!workspaceId) return;

      if (!resolved) {
        setAppliedWbItems(undefined);

        return;
      }

      searchWbCards(workspaceId, resolvedFiltersToSearchBody(resolved))
        .then((r) => setAppliedWbItems(r.items ?? []))
        .catch(() => setAppliedWbItems([]));
    },
    [workspaceId],
  );

  const filterSources = useMemo(
    () => combineFilterSources(dimensions, wbItems),
    [dimensions, wbItems],
  );

  const skuFilterSources = useMemo(() => {
    const items = appliedWbItems ?? wbItems;

    return combineFilterSources(dimensions, items);
  }, [dimensions, wbItems, appliedWbItems]);

  const selectedNmIdsSeed = useMemo(
    () => (selectedNmId != null ? [String(selectedNmId)] : []),
    [selectedNmId],
  );

  const { filterProps, persist, getSelectedNmId, resetAll } = useFilterController({
    filterSources,
    skuFilterSources,
    onCategoryFiltersChange: handleCategoryFiltersChange,
    isSingleSelect: true,
    persistKey: undefined,
    selectedNmIdsSeed,
    applySeedWhileActive: isOpen,
  });

  const displayText = useMemo(() => {
    if (selectedNmId == null) return null;

    const nmIdStr = String(selectedNmId);
    const item = (filterProps?.skuItems ?? []).find((row) => row.nmId === nmIdStr);

    return item?.title ?? nmIdStr;
  }, [selectedNmId, filterProps.skuItems]);

  const handleApply = useCallback(
    (ctx: FilterPopoverRenderContext) => {
      persist();
      const nmId = getSelectedNmId();

      if (nmId) {
        onSelect(Number(nmId));
      }

      ctx.close();
    },
    [persist, getSelectedNmId, onSelect],
  );

  const handleReset = useCallback(
    (ctx: FilterPopoverRenderContext) => {
      resetAll();
      setAppliedWbItems(undefined);

      if (workspaceId) {
        searchWbCards(workspaceId, { sids: [], filters: [] }).then((resp) =>
          setWbItems(resp.items ?? []),
        );
      }

      ctx.close();
    },
    [resetAll, workspaceId],
  );

  if (!workspaceId) {
    return (
      <div
        className={clsx(
          'flex items-center justify-center w-full h-full min-h-10',
          'bg-white border-2 border-dashed rounded-md border-primary-500/20',
          error && 'border-red-500',
        )}
        aria-hidden
      >
        <PlusIcon width={20} height={20} color="var(--color-primary-500)" />
      </div>
    );
  }

  return (
    <FilterPopoverTrigger
      placement="bottomLeft"
      open={isOpen}
      onOpenChange={setIsOpen}
      className="w-full h-full min-w-0"
      triggerBlock
      trigger={
        <div
          className={clsx(
            'flex items-center justify-center w-full h-full min-h-10 min-w-0',
            'bg-white border-2 border-dashed rounded-md border-primary-500/20',
            'cursor-pointer',
            error && 'border-red-500',
          )}
        >
          {displayText ? (
            <span className="text-sm truncate px-3 text-left w-full" title={displayText}>
              {displayText}
            </span>
          ) : (
            <PlusIcon width={20} height={20} color="var(--color-primary-500)" />
          )}
        </div>
      }
      content={(ctx) => (
        <FilterPopoverContent
          {...filterProps}
          onApply={() => handleApply(ctx)}
          onReset={() => handleReset(ctx)}
        />
      )}
    />
  );
};

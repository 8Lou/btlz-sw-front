'use client';

import clsx from 'clsx';
import { useCallback, useEffect, useMemo, useState } from 'react';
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
import styles from './EntryPointsTable.module.scss';

interface Props {
  workspaceId: number;
  selectedNmId: number | null;
  onSelect: (item: { nmId: number; title: string; vendorCode: string; imageUrl?: string }) => void;
  fallbackTitle: string;
  fallbackArticle: string;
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

    if (values?.length) filters.push({ type, values: [...values] });
  }

  return { sids: [], filters };
}

export default function EntryPointsProductPicker({
  workspaceId,
  selectedNmId,
  onSelect,
  fallbackTitle,
  fallbackArticle,
}: Props) {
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
  const skuFilterSources = useMemo(
    () => combineFilterSources(dimensions, appliedWbItems ?? wbItems),
    [dimensions, wbItems, appliedWbItems],
  );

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

  const displayItem = useMemo(() => {
    if (selectedNmId == null) return null;

    const nmIdStr = String(selectedNmId);
    const items = appliedWbItems ?? wbItems;
    const found = items.find((row) => String(row.nmId) === nmIdStr);

    return found ?? null;
  }, [selectedNmId, wbItems, appliedWbItems]);

  const handleApply = useCallback(
    (ctx: FilterPopoverRenderContext) => {
      persist();
      const nmId = getSelectedNmId();

      if (nmId) {
        const items = appliedWbItems ?? wbItems;
        const found = items.find((row) => String(row.nmId) === nmId);

        if (found) {
          onSelect({
            nmId: Number(nmId),
            title: found.title || String(nmId),
            vendorCode: found.vendorCode ?? '',
            imageUrl: wbCardPreviewBase(found),
          });
        }
      }

      ctx.close();
    },
    [persist, getSelectedNmId, onSelect, appliedWbItems, wbItems],
  );

  const handleReset = useCallback(
    (ctx: FilterPopoverRenderContext) => {
      resetAll();
      setAppliedWbItems(undefined);

      if (workspaceId) {
        searchWbCards(workspaceId, { sids: [], filters: [] })
          .then((resp) => setWbItems(resp.items ?? []))
          .catch(() => setWbItems([]));
      }

      ctx.close();
    },
    [resetAll, workspaceId],
  );

  const triggerTitle = displayItem?.title || fallbackTitle;
  const triggerArticle = displayItem
    ? `${displayItem.nmId} / ${displayItem.vendorCode ?? ''}`
    : fallbackArticle;

  return (
    <FilterPopoverTrigger
      placement="bottomLeft"
      open={isOpen}
      onOpenChange={setIsOpen}
      className="w-full"
      triggerBlock
      trigger={
        <div className={clsx(styles.productPicker, isOpen && styles.productPickerOpen)}>
          <div className={styles.productMeta}>
            <span className={styles.productTitle} title={triggerTitle}>
              {triggerTitle}
            </span>
            <span className={styles.productArticle} title={triggerArticle}>
              {triggerArticle}
            </span>
          </div>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            className={clsx(styles.productPickerChevron, isOpen && styles.productPickerChevronOpen)}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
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
}

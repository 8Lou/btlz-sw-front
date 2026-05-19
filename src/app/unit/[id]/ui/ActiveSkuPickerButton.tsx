'use client';

import type { WbCardsFilterTrackedItem } from '@/api';
import type { Workspace } from '@/contexts/WorkspaceContext';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import { useFilterController, type FilterSource } from '@/features/filter-controller';
import type { SkuItem } from '@/features/sku-select';
import FilterIcon from '@/icons/FilterIcon';
import { FilterPopoverContent, FilterPopoverTrigger } from '@/shared/ui/filter-popover';
import type { FilterPopoverRenderContext } from '@/shared/ui/filter-popover/FilterPopoverTrigger';
import { useCallback, useMemo, useState } from 'react';
import { useUnitFilterSources } from '../model/useUnitFilterSources';
import type { ActiveSkuSaveResult } from '@/features/active-sku';

interface Props {
  workspace: Workspace | null;
  disabled?: boolean;
  onSave: (items: WbCardsFilterTrackedItem[]) => Promise<ActiveSkuSaveResult | null>;
}

const getSkuKey = (item: Pick<SkuItem, 'sid' | 'nmId'>) => `${item.sid ?? ''}|${item.nmId}`;

const getActiveSkuIdsSeed = (filterSources: FilterSource[] | undefined): number[] => {
  const ids: number[] = [];
  let id = 0;

  for (const source of filterSources ?? []) {
    for (const value of source.values) {
      if (source.type === 'nmId' && value.sid && Boolean(value.isActive)) {
        ids.push(id);
      }

      id++;
    }
  }

  return ids;
};

const buildActiveSkuDiff = (
  allItems: SkuItem[],
  selectedItems: SkuItem[],
): WbCardsFilterTrackedItem[] => {
  const selectedKeys = new Set(selectedItems.map(getSkuKey));

  return allItems.flatMap((item) => {
    if (!item.sid) return [];

    const nmId = Number(item.nmId);

    if (!Number.isFinite(nmId)) return [];

    const nextIsActive = selectedKeys.has(getSkuKey(item));

    if (nextIsActive === Boolean(item.isActive)) return [];

    return [{ sid: item.sid, nmId, isActive: nextIsActive }];
  });
};

export const ActiveSkuPickerButton = ({ workspace, disabled = false, onSave }: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const { showToast } = useToast();
  const {
    filtersData,
    appliedFiltersData,
    onCategoryFiltersChange: handleCategoryFiltersChange,
  } = useUnitFilterSources({ workspace, revalidationFlag: isOpen, enabled: isOpen });

  const activeSkuIdsSeed = useMemo(() => getActiveSkuIdsSeed(filtersData), [filtersData]);

  const {
    filterProps,
    reset,
    persist,
    getSelectedSkuItems,
    getAllSkuItems,
  } = useFilterController({
    filterSources: filtersData,
    skuFilterSources: appliedFiltersData ?? filtersData,
    onCategoryFiltersChange: handleCategoryFiltersChange,
    persistKey: undefined,
    selectedSkuIdsSeed: activeSkuIdsSeed,
    applySeedWhileActive: isOpen,
    restrictToSkuItems: false,
  });

  const handleApply = useCallback(
    async (ctx: FilterPopoverRenderContext) => {
      const items = buildActiveSkuDiff(getAllSkuItems(), getSelectedSkuItems());

      if (items.length === 0) {
        persist();
        ctx.close();
        showToast('Нет изменений активных SKU', ToastType.Info);

        return;
      }

      const result = await onSave(items);

      if (!result) return;

      persist();

      if (result.skipped.length > 0) {
        showToast(
          `Активные SKU сохранены: ${result.applied}, пропущено: ${result.skipped.length}`,
          ToastType.Warning,
        );
      } else {
        showToast(`Активные SKU сохранены: ${result.applied}`, ToastType.Access);
      }

      ctx.close();
    },
    [getAllSkuItems, getSelectedSkuItems, onSave, persist, showToast],
  );

  return (
    <FilterPopoverTrigger
      placement="bottomLeft"
      buttonVariant="outline"
      buttonSize="sm"
      label="Выбрать Активные SKU"
      buttonClassName="bg-success-light! border-success! text-success-active!"
      disabled={disabled || !workspace}
      open={isOpen}
      onOpenChange={setIsOpen}
      content={(ctx) => (
        <FilterPopoverContent
          {...filterProps}
          onApply={() => handleApply(ctx)}
          onReset={reset}
        />
      )}
    />
  );
};

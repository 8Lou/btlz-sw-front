'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Button from '@/shared/ui/button/Button';
import Input from '@/shared/ui/input/Input';
import SearchIcon from '@/icons/SearchIcon';
import { Select } from '@/shared/ui/select/Select';
import { SkuList } from '@/features/sku-select/ui/SkuList';
import { SkuSelectAll } from '@/features/sku-select/ui/SkuSelectAll';
import { useSkuSelectStore } from '@/features/sku-select/model/skuSelectStore';
import type { SkuItem } from '@/features/sku-select';
import type { FilterPopoverContentType } from './types';

/** Поднимает SKU из priorityNmIds вверх, сохраняя их относительный порядок; остальные — ниже, порядок как в items */
function sortSkuItemsByPriorityNmIds(items: SkuItem[], priorityNmIds: string[]): SkuItem[] {
  if (priorityNmIds.length === 0) return items;

  const priorityRankByNmId = new Map<string, number>(
    priorityNmIds.map((nmId, indexInPriorityList) => [nmId, indexInPriorityList]),
  );

  return [...items].sort((left, right) => {
    const leftPriorityIndex = priorityRankByNmId.get(left.nmId);
    const rightPriorityIndex = priorityRankByNmId.get(right.nmId);

    const leftIsPinned = leftPriorityIndex !== undefined;
    const rightIsPinned = rightPriorityIndex !== undefined;

    if (leftIsPinned && rightIsPinned) {
      return leftPriorityIndex - rightPriorityIndex;
    }
    if (leftIsPinned) return -1;
    if (rightIsPinned) return 1;
    return 0;
  });
}

export const FilterPopoverContent = ({
  searchValue = '',
  onSearchChange,
  filterCategory = '',
  onFilterCategoryChange = () => {},
  filterCategoryOptions = [],
  filterValue = '',
  onFilterValueChange = () => {},
  filterValueOptions = [],
  filterValueDisabled = false,
  extraCategory = '',
  onExtraCategoryChange = () => {},
  extraCategoryOptions = [],
  extraValue = '',
  onExtraValueChange = () => {},
  extraValueOptions = [],
  extraValueDisabled = false,
  filterSources,
  onCategoryFiltersChange,
  isLoadingOptions = false,
  hasErrorOptions = false,
  searchItems = [],
  selectedSearchIds: _selectedSearchIds = [],
  onSearchApply: _onSearchApply = () => {},
  isSingleSelect = false,
  skuItems = [],
  skuPriorityNmIds,
  selectedSkuIds = [],
  onSkuApply = () => {},
  onApply,
  onReset,
  applyButtonLabel = 'Применить',
  resetButtonLabel = 'Сбросить',
}: FilterPopoverContentType) => {
  const setIsSingleSelect = useSkuSelectStore((s) => s.setIsSingleSelect);

  useEffect(() => {
    setIsSingleSelect(isSingleSelect);
  }, [isSingleSelect, setIsSingleSelect]);

  const [isApplyPending, setIsApplyPending] = useState(false);

  const [skuSelectedIds, setSkuSelectedIds] = useState<number[]>(selectedSkuIds);
  const skuInitialIds = useRef<number[]>(selectedSkuIds);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSkuSelectedIds(selectedSkuIds);
  }, [selectedSkuIds]);

  useEffect(() => {
    skuInitialIds.current = selectedSkuIds;
  }, [selectedSkuIds]);

  const displayItems = searchValue ? searchItems : skuItems;

  const sortedDisplayItems = useMemo(() => {
    if (skuPriorityNmIds?.length) {
      return sortSkuItemsByPriorityNmIds(displayItems, skuPriorityNmIds);
    }
    return [...displayItems].sort((a, b) => {
      const aSelected = skuInitialIds.current.includes(a.id) ? 0 : 1;
      const bSelected = skuInitialIds.current.includes(b.id) ? 0 : 1;
      return aSelected - bSelected;
    });
  }, [displayItems, skuPriorityNmIds, selectedSkuIds]);

  const isAllSelected =
    displayItems.length > 0 && displayItems.every((item) => skuSelectedIds.includes(item.id));
  const isIndeterminate =
    displayItems.some((item) => skuSelectedIds.includes(item.id)) && !isAllSelected;

  const toggleSku = (id: number) => {
    if (isSingleSelect) {
      setSkuSelectedIds([id]);
    } else {
      setSkuSelectedIds((prev) =>
        prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
      );
    }
  };

  const toggleAllSku = () => {
    const itemIds = displayItems.map((i) => i.id);
    if (isAllSelected) {
      setSkuSelectedIds((prev) => prev.filter((id) => !itemIds.includes(id)));
      return;
    }
    setSkuSelectedIds((prev) => [...new Set([...prev, ...itemIds])]);
  };

  const handleSearchChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    onSearchChange?.(e);
  };

  useEffect(() => {
    if (!filterValue && !extraValue) {
      onCategoryFiltersChange?.(null);
      return;
    }

    const accumulated: Record<string, string[]> = {};
    const resolve = (label: string, valueTitle: string) => {
      const f = filterSources?.find((f) => f.label === label);
      if (!f) return;
      const v = f.values.find((v) => v.title === valueTitle);
      if (v) accumulated[f.type] = [...(accumulated[f.type] ?? []), v.value];
    };

    if (filterCategory && filterValue) resolve(filterCategory, filterValue);
    if (extraCategory && extraValue) resolve(extraCategory, extraValue);

    onCategoryFiltersChange?.(accumulated);
  }, [
    filterValue,
    extraValue,
    filterCategory,
    extraCategory,
    filterSources,
    onCategoryFiltersChange,
  ]);

  const handleApplyClick = async () => {
    onSkuApply(skuSelectedIds);
    if (!onApply) return;
    setIsApplyPending(true);
    try {
      await Promise.resolve(onApply());
    } finally {
      setIsApplyPending(false);
    }
  };

  return (
    <div className="w-77 box-border">
      <div className="p-3.5 border-b border-gray-200">
        <Input
          size="sm"
          placeholder="Поиск"
          prefixIcon={<SearchIcon width={16} height={16} color="var(--color-gray-600)" />}
          value={searchValue}
          onChange={handleSearchChange}
          className="text-sm! w-full!"
        />
      </div>
      <div className="flex flex-col mx-4 pt-2 pb-4 gap-2 border-b border-gray-200">
        <div className="text-gray-700">Фильтровать по</div>
        <div className="flex items-center gap-2">
          <Select
            variant="default"
            className="flex-1 min-w-0 !text-sm !text-black"
            size="sm"
            value={filterCategory}
            onChange={onFilterCategoryChange}
            options={filterCategoryOptions}
            placeholder="Выберите"
            isLoading={isLoadingOptions}
            hasError={hasErrorOptions}
          />
          <Select
            variant="default"
            className="flex-1 min-w-0 !text-sm !text-black"
            theme={{ dropdown: '!w-auto' }}
            size="sm"
            value={filterValue}
            onChange={onFilterValueChange}
            options={filterValueOptions}
            placeholder="Выберите"
            disabled={filterValueDisabled}
            isLoading={isLoadingOptions}
            hasError={hasErrorOptions}
          />
        </div>
        <div className="flex items-center gap-2">
          <Select
            variant="default"
            className="flex-1 min-w-0 !text-sm !text-black"
            size="sm"
            value={extraCategory}
            onChange={onExtraCategoryChange}
            options={extraCategoryOptions}
            placeholder="Выберите"
            isLoading={isLoadingOptions}
            hasError={hasErrorOptions}
          />
          <Select
            variant="default"
            className="flex-1 min-w-0 !text-sm !text-black"
            theme={{ dropdown: '!w-auto' }}
            size="sm"
            value={extraValue}
            onChange={onExtraValueChange}
            options={extraValueOptions}
            placeholder="Выберите"
            disabled={extraValueDisabled}
            isLoading={isLoadingOptions}
            hasError={hasErrorOptions}
          />
        </div>
      </div>
      <div>
        <div className="h-70 overflow-y-auto ml-2 mr-4 [&::-webkit-scrollbar]:w-2.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:rounded [&::-webkit-scrollbar-thumb]:min-h-21.75">
          <SkuList
            items={sortedDisplayItems}
            selectedIds={skuSelectedIds}
            search={searchValue}
            onToggle={toggleSku}
            listRef={listRef}
          />
        </div>
        {displayItems.length > 0 && !isSingleSelect && (
          <SkuSelectAll
            isAllSelected={isAllSelected}
            isIndeterminate={isIndeterminate}
            onToggleAll={toggleAllSku}
          />
        )}
      </div>
      <div className="flex gap-2 p-2.75 border-t border-gray-200">
        <Button
          size="sm"
          variant="primary"
          fullWidth
          loading={isApplyPending}
          onClick={handleApplyClick}
        >
          {applyButtonLabel}
        </Button>
        <Button
          size="sm"
          variant="outline"
          fullWidth
          disabled={isApplyPending}
          onClick={() => {
            onReset?.();
          }}
        >
          {resetButtonLabel}
        </Button>
      </div>
    </div>
  );
};

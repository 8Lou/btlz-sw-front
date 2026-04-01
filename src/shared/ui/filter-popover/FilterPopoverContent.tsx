'use client';

import React, { useEffect, useState } from 'react';
import Button from '@/shared/ui/button/Button';
import Input from '@/shared/ui/input/Input';
import SearchIcon from '@/icons/SearchIcon';
import { Select } from '@/shared/ui/select/Select';
import Popover from '@/shared/ui/popover/PopoverWithTrigger';
import { SkuSelectModal } from '@/features/sku-select';
import DownIcon from '@/icons/DownIcon';
import type { FilterPopoverContentType } from './types';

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
  selectedSearchIds = [],
  onSearchApply = () => {},
  isSingleSelect = false,
  skuItems = [],
  selectedSkuIds = [],
  onSkuApply = () => {},
  onSingleSkuSelect,
  onApply,
  onReset,
}: FilterPopoverContentType) => {
  const [skuModalOpen, setSkuModalOpen] = useState(false);
  const [searchPopoverOpen, setSearchPopoverOpen] = useState(false);

  const handleSearchChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    onSearchChange?.(e);
    setSearchPopoverOpen(!!e.target.value);
  };

  const handleSearchPopoverClose = () => setSearchPopoverOpen(false);
  const handleSearchApply = (ids: number[]) => {
    onSearchApply(ids);
    setSearchPopoverOpen(false);
  };

  const handleSkuModalClose = () => setSkuModalOpen(false);
  const handleSkuModalToggle = () => setSkuModalOpen((v) => !v);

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
  }, [filterValue, extraValue, filterCategory, extraCategory, filterSources]);

  return (
    <div className="w-77 h-78.5 box-border">
      <div className="p-4 border-b border-gray-300">
        <Popover
          className="w-full!"
          shiftX={-12}
          trigger="click"
          placement="bottomLeft"
          visible={searchPopoverOpen}
          clickOutSideClb={handleSearchPopoverClose}
          content={
            searchPopoverOpen && (
              <SkuSelectModal
                isSingleSelect={isSingleSelect}
                onClose={handleSearchPopoverClose}
                onApply={handleSearchApply}
                items={searchItems}
                value={selectedSearchIds}
              />
            )
          }
        >
          <Input
            size="sm"
            placeholder="Поиск"
            prefixIcon={<SearchIcon width={16} height={16} color="var(--color-gray-600)" />}
            value={searchValue}
            onChange={handleSearchChange}
            className="text-sm! w-full!"
          />
        </Popover>
      </div>
      <div className="flex flex-col p-4 gap-2 border-b border-gray-300">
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
        <div className="flex flex-col gap-2">
          <div className="text-gray-700">SKU</div>
          <Popover
            trigger="click"
            placement="bottomLeft"
            shiftX={-12}
            visible={skuModalOpen}
            className=""
            clickOutSideClb={handleSkuModalClose}
            content={
              skuModalOpen && (
                <SkuSelectModal
                  onClose={handleSkuModalClose}
                  onApply={onSkuApply}
                  onSingleSelect={onSingleSkuSelect}
                  items={skuItems}
                  value={selectedSkuIds}
                  isSingleSelect={isSingleSelect}
                />
              )
            }
          >
            <button
              type="button"
              onClick={handleSkuModalToggle}
              className="flex items-center justify-between w-full h-8 px-3 text-sm border border-gray-300 rounded-md bg-white hover:bg-bg-hover transition-colors cursor-pointer"
            >
              <span className={selectedSkuIds.length > 0 ? 'text-text-primary' : 'text-gray-400'}>
                {selectedSkuIds.length > 0
                  ? isSingleSelect
                    ? (skuItems.find((item) => item.id === selectedSkuIds[0])?.nmId ?? 'Все')
                    : `Выбрано (${selectedSkuIds.length})`
                  : 'Все'}
              </span>
              <DownIcon className="shrink-0 text-gray-400" />
            </button>
          </Popover>
        </div>
      </div>
      <div className="flex gap-2 px-4 py-2">
        <Button size="sm" variant="primary" fullWidth onClick={onApply}>
          Применить
        </Button>
        <Button size="sm" variant="outline" fullWidth onClick={onReset}>
          Сбросить
        </Button>
      </div>
    </div>
  );
};

import Button from '@/shared/ui/button/Button';
import Input from '@/shared/ui/input/Input';
import SearchIcon from '@/icons/SearchIcon';
import ChevronDownIcon from '@/icons/ChevronDownIcon';
import React, { useState } from 'react';
import { Select } from '@/shared/ui/select/Select';
import { ALL_OPTION } from '@/app/rnp/consts/consts';
import Popover from '@/shared/ui/popover/PopoverWithTrigger';
import { SkuSelectModal } from './SkuSelectModal';

export const FilterPopover = () => {
  const [skuModalOpen, setSkuModalOpen] = useState(false);
  const [selectedSkuIds, setSelectedSkuIds] = useState<number[]>([]);

  // TODO: заменить заглушки на реальную логику фильтров
  const filterFormState = {
    filterValue: '',
    filterCategory: '',
    extraCategory: '',
    extraValue: '',
  };
  const handleFilterValueChange = () => {};
  const selectedFilterValues: string[] = [];
  const isLoadingOptions = false;
  const hasErrorOptions = false;
  const handleExtraCategoryChange = () => {};
  const extraCategoryOptions: string[] = [];
  const handleExtraValueChange = () => {};
  const selectedExtraFilterValues: string[] = [];

  return (
    <div className="w-77 h-78.5 box-border">
      <div className="p-4 border-b border-gray-300">
        <Input
          size="sm"
          placeholder="Поиск"
          prefixIcon={<SearchIcon width={16} height={16} color="var(--color-gray-600)" />}
          onChange={() => {}}
          className="!text-sm"
        />
      </div>
      <div className="flex flex-col p-4 gap-2 border-b border-gray-300">
        <div className="text-gray-700">Фильтровать по</div>
        <div className="flex items-center gap-2">
          <Select
            variant="default"
            className="flex-1 min-w-0 !text-sm !text-black"
            size="sm"
            value={filterFormState.extraCategory}
            onChange={handleExtraCategoryChange}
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
            value={filterFormState.filterValue}
            onChange={handleFilterValueChange}
            options={selectedFilterValues}
            placeholder="Выберите"
            disabled={filterFormState.filterCategory === ALL_OPTION}
            isLoading={isLoadingOptions}
            hasError={hasErrorOptions}
          />
        </div>
        <div className="flex items-center gap-2">
          <Select
            variant="default"
            className="flex-1 min-w-0 !text-sm !text-black"
            size="sm"
            value={filterFormState.extraCategory}
            onChange={handleExtraCategoryChange}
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
            value={filterFormState.extraValue}
            onChange={handleExtraValueChange}
            options={selectedExtraFilterValues}
            placeholder="Выберите"
            disabled={filterFormState.extraCategory === ALL_OPTION}
            isLoading={isLoadingOptions}
            hasError={hasErrorOptions}
          />
        </div>
        <div className="flex flex-col gap-2">
          <div className="text-gray-700">SKU</div>
          <Popover
            trigger="click"
            placement="bottomLeft"
            visible={skuModalOpen}
            clickOutSideClb={() => setSkuModalOpen(false)}
            content={
              <SkuSelectModal
                isOpen={skuModalOpen}
                onClose={() => setSkuModalOpen(false)}
                onApply={(ids) => setSelectedSkuIds(ids)}
              />
            }
          >
            <button
              type="button"
              onClick={() => setSkuModalOpen((v) => !v)}
              className="flex items-center justify-between w-full h-8 px-3 text-sm border border-gray-300 rounded-md bg-white hover:bg-bg-hover transition-colors"
            >
              <span className={selectedSkuIds.length > 0 ? 'text-text-primary' : 'text-gray-400'}>
                {selectedSkuIds.length > 0 ? `Выбрано: ${selectedSkuIds.length}` : 'Все'}
              </span>
              <ChevronDownIcon className="shrink-0 text-gray-400" />
            </button>
          </Popover>
        </div>
      </div>
      <div className="flex gap-2 px-4 py-2">
        <Button size="sm" variant="primary" fullWidth>
          Применить
        </Button>
        <Button size="sm" variant="outline" fullWidth>
          Отменить
        </Button>
      </div>
    </div>
  );
};

export default FilterPopover;

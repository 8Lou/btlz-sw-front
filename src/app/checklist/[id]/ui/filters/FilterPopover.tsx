import Button from '@/shared/ui/button/Button';
import Input from '@/shared/ui/input/Input';
import SearchIcon from '@/icons/SearchIcon';
import ChevronDownIcon from '@/icons/ChevronDownIcon';
import React, { useState } from 'react';
import { Select } from '@/shared/ui/select/Select';
import { ALL_OPTION } from '@/app/rnp/consts/consts';
import Popover from '@/shared/ui/popover/PopoverWithTrigger';
import { SkuSelectModal } from '@/features/sku-select';

//TODO заменить на реальные данные
const MOCK_SKU_ITEMS = [
  { id: 1, title: 'Костюм купальный женский', nmId: '219065263', vendorCode: 'р-001-81' },
  { id: 2, title: 'Ремень мужской кожаный', nmId: '318274651', vendorCode: 'р-002-14' },
  { id: 3, title: 'Платье летнее льняное', nmId: '421853920', vendorCode: 'р-003-55' },
  { id: 4, title: 'Футболка базовая белая', nmId: '512947302', vendorCode: 'р-004-22' },
  { id: 5, title: 'Джинсы прямые синие', nmId: '637182049', vendorCode: 'р-005-77' },
  { id: 6, title: 'Кроссовки беговые', nmId: '748391025', vendorCode: 'р-006-33' },
  { id: 7, title: 'Куртка зимняя пуховая', nmId: '859204716', vendorCode: 'р-007-89' },
];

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
              skuModalOpen && (
                <SkuSelectModal
                  onClose={() => setSkuModalOpen(false)}
                  onApply={setSelectedSkuIds}
                  items={MOCK_SKU_ITEMS}
                  value={selectedSkuIds}
                />
              )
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

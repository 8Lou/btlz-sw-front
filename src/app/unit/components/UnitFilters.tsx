'use client';

import React from 'react';
import { Select } from '../../../shared/ui/select/Select';

interface UnitFiltersProps {
  isFiltersVisible: boolean;
  filters: {
    nmId?: number;
    brand?: string;
    subjectName?: string;
    vendorCode?: string;
    tags?: string;
    sebesRub?: boolean;
    fulfillment?: boolean;
    itemsWithoutData?: boolean;
  };
  filterOptions: {
    nmIds: number[];
    brands: string[];
    vendorCodes: string[];
    subjectNames: string[];
    tags: string[];
  };
  handleFilterChange: (key: string, value: string | number | boolean | undefined) => void;
}

export function UnitFilters({
  isFiltersVisible,
  filters,
  filterOptions,
  handleFilterChange,
}: UnitFiltersProps) {
  return (
    <div
      className={`transition-all duration-500 ease-in-out ${
        isFiltersVisible ? 'min-h-[100px] opacity-100' : 'max-h-0 opacity-0'
      }`}
      style={{
        transitionProperty: 'max-height, opacity, padding',
        transitionDuration: '500ms',
        transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)',
      }}
      data-debug={`isFiltersVisible: ${isFiltersVisible}`}
    >
      <div className="flex flex-wrap gap-4 pt-4 pl-4">
        <div
          className={`flex flex-col gap-2 transition-all duration-300 ${isFiltersVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}
        >
          <label className="text-sm font-medium text-gray-700">Выбрать бренд</label>
          <Select
            variant="outline"
            value={filters.brand || ''}
            onChange={(value: string) => handleFilterChange('brand', value)}
            options={['Все бренды', ...filterOptions.brands]}
            placeholder="Все бренды"
            className="min-w-[150px]"
          />
        </div>

        <div
          className={`flex flex-col gap-2 transition-all duration-300 delay-75 ${isFiltersVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}
        >
          <label className="text-sm font-medium text-gray-700">Выбрать категорию</label>
          <Select
            variant="outline"
            value={filters.subjectName || ''}
            onChange={(value: string) => handleFilterChange('subjectName', value)}
            options={['Все категории', ...filterOptions.subjectNames]}
            placeholder="Все категории"
            className="min-w-[150px]"
          />
        </div>

        <div
          className={`flex flex-col gap-2 transition-all duration-300 delay-150 ${isFiltersVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}
        >
          <label className="text-sm font-medium text-gray-700">Выбрать тэг</label>
          <Select
            variant="outline"
            value={filters.tags || ''}
            onChange={(value: string) => handleFilterChange('tags', value)}
            options={['Все тэги', ...filterOptions.tags]}
            placeholder="Все тэги"
            className="min-w-[150px]"
          />
        </div>

        <div
          className={`flex flex-col gap-2 transition-all duration-300 delay-200 ${isFiltersVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}
        >
          <label className="text-sm font-medium text-gray-700">Фильтры</label>
          <div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={filters.itemsWithoutData === true}
                onChange={(e) =>
                  handleFilterChange('itemsWithoutData', e.target.checked ? true : undefined)
                }
              />
              <span className="text-sm">Товары без данных</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}

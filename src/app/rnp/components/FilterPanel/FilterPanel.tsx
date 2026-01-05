import React, { useEffect, useRef, useState } from 'react';
import { Select } from '@/shared/ui/select/Select';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import { CheckboxStates, Filter, FilterValues, Ordering } from '../../types';
import styles from './FilterPanel.module.scss';
import Button from '@/shared/ui/button/Button';
import { ALL_OPTION } from '@/app/rnp/consts/consts';
import { months } from '@/shared/consts/months';
import CrossLit from '@/public/images/icons/CrossLit';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import clsx from 'clsx';

export type FilterType = 'category' | 'brand' | 'tag' | 'splice'

export interface RnpFiltersData {
  filters: Array<{
    type: FilterType;
    values: string[];
  }>;
  month: number;
  sort: string;
  buyoutType?: 'fact' | 'expected';
  drrType?: 'orders' | 'buyouts';
}

interface FilterPanelProps {
  sid: string;
  setSid: (sid: string) => void;
  checkboxStates: CheckboxStates;
  onCheckboxChange: (key: keyof CheckboxStates) => (checked: boolean) => void;
  filters?: Filter[];
  orderings?: Ordering[];
  isLoadingFilters?: boolean;
  hasErrorFilters?: boolean;
  onFiltersChange?: (data: RnpFiltersData) => void;
}

const checkboxOptions = [
  {
    key: 'showActualDataCharts' as keyof CheckboxStates,
    label: 'Показать доп. графики',
  },
];

export const FilterPanel: React.FC<FilterPanelProps> = ({
  sid,
  setSid,
  checkboxStates,
  onCheckboxChange,
  filters = [],
  orderings = [],
  isLoadingFilters = false,
  hasErrorFilters = false,
  onFiltersChange,
}) => {
  const getCurrentMonth = () => {
    const now = new Date();
    const month = now.getMonth() + 1;
    return month.toString().padStart(2, '0');
  };

  const [monthValue, setMonthValue] = useState(getCurrentMonth());
  const getDefaultSortValue = () => {
    const ordersSumRubOrdering = orderings.find((o) => o.type === 'ordersSumRub');
    return ordersSumRubOrdering?.label || ALL_OPTION;
  };
  const [sortValue, setSortValue] = useState(getDefaultSortValue());
  const [filterCategory, setFilterCategory] = useState(ALL_OPTION);
  const [filterValue, setFilterValue] = useState(ALL_OPTION);
  const [extraCategory, setExtraCategory] = useState(ALL_OPTION);
  const [extraValue, setExtraValue] = useState(ALL_OPTION);
  const sortInitializedRef = useRef(false);

  const cabinetFilter = filters.find((f) => f.type === 'cabinet');

  const titleToValueMap = new Map<string, string>();
  titleToValueMap.set(ALL_OPTION, ALL_OPTION);
  cabinetFilter?.values.forEach((e: FilterValues) => {
    titleToValueMap.set(e.title, e.value);
  });

  const orderingLabels = [ALL_OPTION, ...orderings.map((o) => o.label)];

  const filterCategoryOptions = [ALL_OPTION, ...filters.map((f) => f.label)];
  const categoryOptions = filterCategoryOptions.filter((type) => type !== extraCategory || type === ALL_OPTION)
  const extraCategoryOptions = filterCategoryOptions.filter((type) => type !== filterCategory || type === ALL_OPTION)

  const selectedFilter = filters.find((f) => f.label === filterCategory);
  const selectedExtraFilter = filters.find((f) => f.label === extraCategory);
  const selectedFilterValues =
    filterCategory === ALL_OPTION
      ? []
      : [ALL_OPTION, ...(selectedFilter?.values?.map((v) => v.title) ?? [])];
  const selectedExtraFilterValues =
    extraCategory === ALL_OPTION
      ? []
      : [ALL_OPTION, ...(selectedExtraFilter?.values?.map((v) => v.title) ?? [])];

  const monthOptions = months.map((m) => m.label);

  const selectedMonthLabel = months.find((m) => m.value === monthValue)?.label || '';

  const handleCabinetFilter = (value: string) => {
    const sid = titleToValueMap.get(value);

    if (sid) {
      setSid(sid);
    }
  };

  const addFilter = (
    value: string,
    category: string,
    filter: Filter | undefined,
    list: RnpFiltersData['filters'],
  ) => {
    if (
      value === ALL_OPTION ||
      category === ALL_OPTION ||
      !filter
    ) {
      return;
    }

    if (filter.type === 'cabinet') {
      handleCabinetFilter(value)

      return;
    }

    const selectedValue = filter.values?.find(v => v.title === value);

    if (!selectedValue) {
      return;
    }

    list.push({
      type: filter.type as FilterType,
      values: [selectedValue.value],
    });
  };

  const buildFiltersData = (): RnpFiltersData => {
    const activeFilters: RnpFiltersData['filters'] = [];

    addFilter(filterValue, filterCategory, selectedFilter, activeFilters)
    addFilter(extraValue, extraCategory, selectedExtraFilter, activeFilters)

    const selectedOrdering = orderings.find((o) => o.label === sortValue);
    const sortType =
      sortValue === ALL_OPTION ? 'ordersSumRub' : selectedOrdering?.type || 'ordersSumRub';

    return {
      filters: activeFilters,
      month: monthValue ? parseInt(monthValue) : 10,
      sort: sortType,
      buyoutType: 'expected',
      drrType: 'orders',
    };
  };

  const handleCategoryChange = (value: string) => {
    setFilterCategory(value);
    setFilterValue(ALL_OPTION)
  }

  const handleExtraCategoryChange = (value: string) => {
    setExtraCategory(value);
    setExtraValue(ALL_OPTION)
  }

  useEffect(() => {
    if (onFiltersChange) {
      onFiltersChange(buildFiltersData());
    }
  }, [
    sid,
    monthValue,
    sortValue,
    filterCategory,
    filterValue,
    extraCategory,
    extraValue,
  ]);

  useEffect(() => {
    if (filterCategory === ALL_OPTION) {
      setFilterValue(ALL_OPTION);
    }
  }, [filterCategory]);

  useEffect(() => {
    if (!sortInitializedRef.current && orderings.length > 0) {
      const ordersSumRubOrdering = orderings.find((o) => o.type === 'ordersSumRub');
      if (ordersSumRubOrdering) {
        setSortValue(ordersSumRubOrdering.label);
        sortInitializedRef.current = true;
      }
    }
  }, [orderings]);

  const resetFilters = () => {
    setSid('');
    setFilterCategory(ALL_OPTION);
    setFilterValue(ALL_OPTION);
    setExtraCategory(ALL_OPTION);
    setExtraValue(ALL_OPTION);
  };

  return (
    <div className={styles.container}>
      <div className={clsx(styles.sectionTitle, styles.monthTitle)}>Выберите месяц</div>
      <div className={styles.selectsRow}>
        <Select
          className={styles.selectBox}
          size="sm"
          value={selectedMonthLabel}
          onChange={(value) => {
            const selectedMonth = months.find((m) => m.label === value);
            setMonthValue(selectedMonth?.value || '');
          }}
          options={monthOptions}
          placeholder="Месяц"
        />
      </div>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Сортировать по</div>
        <Select
          className={styles.selectBox}
          size="sm"
          value={sortValue}
          onChange={setSortValue}
          options={orderingLabels}
          isLoading={isLoadingFilters}
          hasError={hasErrorFilters}
          placeholder="Выберите сортировку"
        />
      </div>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Фильтровать по</div>
        <div className={styles.filterRow}>
          <Select
            className={styles.selectBox}
            size="sm"
            value={filterCategory}
            onChange={handleCategoryChange}
            options={categoryOptions}
            placeholder="Выберите"
            isLoading={isLoadingFilters}
            hasError={hasErrorFilters}
          />
          <Select
            className={styles.selectBox}
            size="sm"
            value={filterValue}
            onChange={setFilterValue}
            options={selectedFilterValues}
            placeholder="Выберите"
            disabled={filterCategory === ALL_OPTION}
            isLoading={isLoadingFilters}
            hasError={hasErrorFilters}
          />
        </div>
        <div className={styles.filterRow}>
          <Select
            className={styles.selectBox}
            size="sm"
            value={extraCategory}
            onChange={handleExtraCategoryChange}
            options={extraCategoryOptions}
            placeholder="Выберите"
            isLoading={isLoadingFilters}
            hasError={hasErrorFilters}
          />
          <Select
            className={styles.selectBox}
            size="sm"
            value={extraValue}
            onChange={setExtraValue}
            options={selectedExtraFilterValues}
            placeholder="Выберите"
            disabled={extraCategory === ALL_OPTION}
            isLoading={isLoadingFilters}
            hasError={hasErrorFilters}
          />
        </div>
      </div>
      <div className={styles.bottomSection}>
        {checkboxOptions.map((option) => (
          <div
            key={option.key}
            className={styles.checkboxOption}
            onClick={() => {
              const currentChecked = checkboxStates[option.key];
              onCheckboxChange(option.key)(!currentChecked);
            }}
          >
            <Checkbox
              size="sm"
              checked={checkboxStates[option.key]}
              onChange={onCheckboxChange(option.key)}
            />
            <div className={styles.checkboxLabel}>{option.label}</div>
          </div>
        ))}
        <InfoTooltip text='Сбросить всё' position='right'>
          <Button variant="outline" onClick={resetFilters} size='sm' className={styles.clearButton}>
            <CrossLit className={styles.clearIcon} color='#99A1B7' />
          </Button>
        </InfoTooltip>
      </div>
  </div>
  );
};

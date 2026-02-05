import React, { useEffect, useRef, useState } from 'react';
import { Select } from '@/shared/ui/select/Select';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import { AvailableMonth, CheckboxStates, Filter, FilterValues, Ordering } from '../../types';
import styles from './FilterPanel.module.scss';
import Button from '@/shared/ui/button/Button';
import { ALL_OPTION } from '@/app/rnp/consts/consts';
import { months } from '@/shared/consts/months';
import CrossLit from '@/icons/CrossLit';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import { WbRnpFilter, WbRnpFilterType } from '@/api/api';

type FilterType = WbRnpFilter['type']

interface DateFilter {
  month: number;
  year?: number;
}

export interface RnpFiltersData extends WbRnpFilterType, DateFilter {
  filters: Array<{
    type: FilterType;
    values: string[];
  }>;
  sort: string;
}

interface FilterPanelProps {
  sid: string;
  setSid: (sid: string) => void;
  checkboxStates: CheckboxStates;
  onCheckboxChange: (key: keyof CheckboxStates) => (checked: boolean) => void;
  filters?: Filter[];
  orderings?: Ordering[];
  availableMonths?: AvailableMonth[];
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
  availableMonths = [],
  isLoadingFilters = false,
  hasErrorFilters = false,
  onFiltersChange,
}) => {
  const getCurrentMonth = () => {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();
    return {
      month,
      year,
    }
  };

  const [dateValue, setDateValue] = useState<DateFilter>(getCurrentMonth());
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

  const formatDateValueToLabel = ({ month, year }: DateFilter) => {
    let result = months[month - 1]?.label || ''
    if (year) {
      result += ` ${year}`
    }
    
    return result
  }

  const parseLabelToDateValue = (label: string) => {
    const [monthName, yearStr] = label.trim().split(/\s+/);

    const month = months.find((m) => m.label === monthName);
    if (!month) {
      console.error(`Month not found: ${monthName}`);
      return getCurrentMonth();
    }

    const result: DateFilter = {
      month: parseInt(month.value, 10)
    };

    if (yearStr) {
      const year = parseInt(yearStr, 10);
      if (!isNaN(year)) {
        result.year = year;
      }
    }

    return result;
  }

  const dateOptions = availableMonths.length > 0
    ? availableMonths.map(formatDateValueToLabel)
    : months.map((m) => formatDateValueToLabel({ month: parseInt(m.value) }))

  const selectedMonthLabel = dateOptions.find((m) => m === formatDateValueToLabel(dateValue)) ?? '';

  const handleCabinetFilter = (value: string) => {
    if (value === ALL_OPTION) {
      setSid('')

      return
    }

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
    if (!filter) {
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
      month: dateValue.month,
      year: dateValue.year,
      sort: sortType,
    };
  };

  const handleCategoryChange = (value: string) => {
    if (filterCategory !== value) {
      const prevFilter = filters.find((f) => f.label === filterCategory);
      if (prevFilter?.type === 'cabinet') {
        setSid('');
      }
    }
    setFilterCategory(value);
    setFilterValue(ALL_OPTION)
  }

  const handleExtraCategoryChange = (value: string) => {
    if (extraCategory !== value) {
      const prevFilter = filters.find((f) => f.label === extraCategory);
      if (prevFilter?.type === 'cabinet') {
        setSid('');
      }
    }
    setExtraCategory(value);
    setExtraValue(ALL_OPTION)
  }

  useEffect(() => {
    if (onFiltersChange) {
      onFiltersChange(buildFiltersData());
    }
  }, [
    sid,
    dateValue,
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
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Выберите месяц</div>
        <div className={styles.selectsRow}>
          <Select
            variant='default'
            className={styles.selectBox}
            size="sm"
            value={selectedMonthLabel}
            onChange={(value) => {
              setDateValue(parseLabelToDateValue(value));
            }}
            options={dateOptions}
            placeholder="Месяц"
          />
        </div>
      </div>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Сортировать по</div>
        <Select
          variant='default'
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
            variant='default'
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
            variant='default'
            className={styles.selectBox}
            theme={{ dropdown: styles.dropdown }}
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
            variant='default'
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
            variant='default'
            className={styles.selectBox}
            theme={{ dropdown: styles.dropdown }}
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

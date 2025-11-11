import React, { useEffect, useState } from 'react';
import { Select } from '@/shared/ui/select/Select';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import { CheckboxStates, Filter, FilterValues, Ordering } from '../../types';
import styles from './FilterPanel.module.scss';
import Button from '@/shared/ui/button/Button';
import { ALL_OPTION } from '@/app/rnp/consts/consts';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';

export interface RnpFiltersData {
  filters: Array<{
    type: 'category' | 'brand' | 'tag' | 'splice';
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
    key: 'considerBuyoutPercent' as keyof CheckboxStates,
    label: 'Учесть % выкупа',
    tooltip: 'Доп. информация',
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
  const [sortValue, setSortValue] = useState(ALL_OPTION);
  const [filterValue1, setFilterValue1] = useState(ALL_OPTION);
  const [filterValue2, setFilterValue2] = useState(ALL_OPTION);

  const cabinetFilter = filters.find((f) => f.type === 'cabinet');

  const cabinetTitles = [
    ALL_OPTION,
    ...(cabinetFilter?.values.map((e: { title: string; value: string }) => e.title) || []),
  ];

  const titleToValueMap = new Map<string, string>();
  titleToValueMap.set(ALL_OPTION, ALL_OPTION);
  cabinetFilter?.values.forEach((e: FilterValues) => {
    titleToValueMap.set(e.title, e.value);
  });

  const currentCabinetTitle =
    sid === ALL_OPTION
      ? ALL_OPTION
      : cabinetFilter?.values.find(
          (e: { title: string; value: string }) => e.value === sid,
        )?.title || ALL_OPTION;

  const orderingLabels = [ALL_OPTION, ...orderings.map((o) => o.label)];

  const filterTypes = [ALL_OPTION, ...filters.map((f) => f.label)];

  const selectedFilter = filters.find((f) => f.label === filterValue1);
  const selectedFilterValues =
    filterValue1 === ALL_OPTION
      ? []
      : [ALL_OPTION, ...(selectedFilter?.values?.map((v) => v.title) ?? [])];

  const months = [
    { value: '01', label: 'Январь' },
    { value: '02', label: 'Февраль' },
    { value: '03', label: 'Март' },
    { value: '04', label: 'Апрель' },
    { value: '05', label: 'Май' },
    { value: '06', label: 'Июнь' },
    { value: '07', label: 'Июль' },
    { value: '08', label: 'Август' },
    { value: '09', label: 'Сентябрь' },
    { value: '10', label: 'Октябрь' },
    { value: '11', label: 'Ноябрь' },
    { value: '12', label: 'Декабрь' },
  ];

  const monthOptions = months.map((m) => m.label);

  const selectedMonthLabel = months.find((m) => m.value === monthValue)?.label || '';

  const buildFiltersData = (): RnpFiltersData => {
    const activeFilters: RnpFiltersData['filters'] = [];

    if (
      filterValue1 !== ALL_OPTION &&
      filterValue2 !== ALL_OPTION &&
      selectedFilter
    ) {
      const filterType = selectedFilter.type as 'category' | 'brand' | 'tag' | 'splice';
      const selectedValueObj = selectedFilter.values.find(v => v.title === filterValue2);
      const actualValue = selectedValueObj?.value || filterValue2;

      activeFilters.push({
        type: filterType,
        values: [actualValue],
      });
    }

    const selectedOrdering = orderings.find((o) => o.label === sortValue);
    const sortType =
      sortValue === ALL_OPTION ? 'ordersSumRub' : selectedOrdering?.type || 'ordersSumRub';

    return {
      filters: activeFilters,
      month: monthValue ? parseInt(monthValue) : 10,
      sort: sortType,
      buyoutType: checkboxStates.considerBuyoutPercent ? 'expected' : 'fact',
      drrType: 'orders',
    };
  };

  useEffect(() => {
    if (onFiltersChange) {
      onFiltersChange(buildFiltersData());
    }
  }, [
    sid,
    monthValue,
    sortValue,
    filterValue1,
    filterValue2,
    checkboxStates.considerBuyoutPercent,
  ]);

  useEffect(() => {
    if (filterValue1 === ALL_OPTION) {
      setFilterValue2(ALL_OPTION);
    }
  }, [filterValue1]);

  const resetFilters = () => {
    setSid(ALL_OPTION);
    setSortValue(ALL_OPTION);
    setFilterValue1(ALL_OPTION);
    setFilterValue2(ALL_OPTION);
    setMonthValue(getCurrentMonth());
  };

  return (
    <div className={styles.container}>
      <div className={styles.selectsRow}>
        <Select
          size="sm"
          value={currentCabinetTitle}
          onChange={(selectedTitle) => {
            const selectedValue = titleToValueMap.get(selectedTitle) || ALL_OPTION;
            setSid(selectedValue);
          }}
          options={cabinetTitles}
          placeholder="Выберите кабинет"
          width={190}
          isLoading={isLoadingFilters && cabinetTitles.length === 1}
          hasError={hasErrorFilters}
          renderOption={(title) => title}
        />
        <Select
          size="sm"
          value={selectedMonthLabel}
          onChange={(value) => {
            const selectedMonth = months.find((m) => m.label === value);
            setMonthValue(selectedMonth?.value || '');
          }}
          options={monthOptions}
          placeholder="Месяц"
          width={80}
        />
      </div>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Сортировать по</div>
        <Select
          size="sm"
          value={sortValue}
          onChange={setSortValue}
          options={orderingLabels}
          placeholder="Выберите сортировку"
        />
      </div>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Фильтровать по</div>
        <div className={styles.filterRow}>
          <Select
            size="sm"
            value={filterValue1}
            onChange={setFilterValue1}
            options={filterTypes}
            placeholder="Выберите"
            width={136}
          />
          <Select
            size="sm"
            value={filterValue2}
            onChange={setFilterValue2}
            options={selectedFilterValues as string[]}
            placeholder="Выберите"
            width={136}
            disabled={filterValue1 === ALL_OPTION}
          />
        </div>
      </div>
      {checkboxOptions.map((option) => (
        <div key={option.key} className={styles.checkboxOption}>
          <Checkbox
            size="sm"
            checked={checkboxStates[option.key]}
            onChange={onCheckboxChange(option.key)}
          />
          <div className={styles.checkboxLabel}>{option.label}</div>
          <InfoTooltip text="Доп. информация" position="top">
            <span className="infoItem">ⓘ</span>
          </InfoTooltip>
        </div>
      ))}
      <Button variant="outline" onClick={resetFilters}>
        Сбросить все
      </Button>
    </div>
  );
};

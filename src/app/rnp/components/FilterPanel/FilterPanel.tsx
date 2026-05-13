import React from 'react';
import { Select } from '@/shared/ui/select/Select';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import { CheckboxStates, FilterValues } from '../../types';
import styles from './FilterPanel.module.scss';
import Button from '@/shared/ui/button/Button';
import { ALL_OPTION } from '@/app/rnp/consts/consts';
import { months } from '@/shared/consts/months';
import CrossLit from '@/icons/CrossLit';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import { WbRnpFilter, WbRnpFilterType } from '@/api/api';
import { useRnpFiltersStore } from '@/app/rnp/model/rnpFiltersStore';

type FilterType = WbRnpFilter['type'];

interface DateFilter {
  month: number;
  year?: number;
}

export interface RnpFiltersData extends WbRnpFilterType, DateFilter {
  filters: Array<{ type: FilterType; values: string[] }>;
  sort: string;
}

const checkboxOptions = [
  {
    key: 'showActualDataCharts' as keyof CheckboxStates,
    label: 'Показать доп. графики',
  },
];

function formatDateValueToLabel({ month, year }: DateFilter): string {
  let result = months[month - 1]?.label ?? '—';

  if (year) result += ` ${year}`;

  return result;
}

function parseLabelToDateValue(label: string): DateFilter {
  const [monthName, yearStr] = label.trim().split(/\s+/);
  const month = months.find((m) => m.label === monthName);

  if (!month) {
    const now = new Date();

    return { month: now.getMonth() + 1, year: now.getFullYear() };
  }

  const result: DateFilter = { month: parseInt(month.value, 10) };

  if (yearStr) {
    const year = parseInt(yearStr, 10);

    if (!isNaN(year)) result.year = year;
  }

  return result;
}

export const FilterPanel: React.FC = () => {
  const {
    filterFormState,
    setSid,
    setFilterForm,
    resetFilterForm,
    checkboxStates,
    setCheckboxState,
    filters,
    orderings,
    availableMonths,
    isLoadingOptions,
    hasErrorOptions,
  } = useRnpFiltersStore();
  const cabinetFilter = filters.find((f) => f.type === 'cabinet');
  const titleToValueMap = new Map<string, string>();

  titleToValueMap.set(ALL_OPTION, ALL_OPTION);
  cabinetFilter?.values.forEach((e: FilterValues) => {
    titleToValueMap.set(e.title, e.value);
  });

  const orderingLabels = [ALL_OPTION, ...orderings.map((o) => o.label)];
  const filterCategoryOptions = [ALL_OPTION, ...filters.map((f) => f.label)];
  const categoryOptions = filterCategoryOptions.filter(
    (type) => type !== filterFormState.extraCategory || type === ALL_OPTION,
  );
  const extraCategoryOptions = filterCategoryOptions.filter(
    (type) => type !== filterFormState.filterCategory || type === ALL_OPTION,
  );

  const selectedFilter = filters.find((f) => f.label === filterFormState.filterCategory);
  const selectedExtraFilter = filters.find((f) => f.label === filterFormState.extraCategory);
  const selectedFilterValues =
    filterFormState.filterCategory === ALL_OPTION
      ? []
      : [ALL_OPTION, ...(selectedFilter?.values?.map((v) => v.title) ?? [])];
  const selectedExtraFilterValues =
    filterFormState.extraCategory === ALL_OPTION
      ? []
      : [ALL_OPTION, ...(selectedExtraFilter?.values?.map((v) => v.title) ?? [])];

  const dateOptions =
    availableMonths.length > 0
      ? availableMonths.map(formatDateValueToLabel)
      : months.map((m) => formatDateValueToLabel({ month: parseInt(m.value, 10) }));

  const selectedMonthLabel =
    dateOptions.find((m) => m === formatDateValueToLabel(filterFormState.dateValue)) ?? '—';

  const handleCategoryChange = (value: string) => {
    setFilterForm({ filterCategory: value, filterValue: ALL_OPTION });
  };

  const handleExtraCategoryChange = (value: string) => {
    setFilterForm({ extraCategory: value, extraValue: ALL_OPTION });
  };

  const handleCabinetValue = (value: string) => {
    if (value === ALL_OPTION) setSid('');
    else {
      const sidValue = titleToValueMap.get(value);

      if (sidValue) setSid(sidValue);
    }
  };

  const handleFilterValueChange = (value: string) => {
    const filterDef = filters.find((f) => f.label === filterFormState.filterCategory);

    if (filterDef?.type === 'cabinet') handleCabinetValue(value);

    setFilterForm({ filterValue: value });
  };

  const handleExtraValueChange = (value: string) => {
    const filterDef = filters.find((f) => f.label === filterFormState.extraCategory);

    if (filterDef?.type === 'cabinet') handleCabinetValue(value);

    setFilterForm({ extraValue: value });
  };

  const handleSelectMonth = (value: string) => {
    setFilterForm({ dateValue: parseLabelToDateValue(value) });
  };

  const handleSortChange = (value: string) => {
    setFilterForm({ sortValue: value });
  };

  const handleCheckboxChange = (key: keyof CheckboxStates) => (checked: boolean) => {
    setCheckboxState(key, checked);
  };

  const handleCheckboxOptionClick = (key: keyof CheckboxStates) => {
    setCheckboxState(key, !checkboxStates[key]);
  };

  return (
    <div className={styles.container}>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Выберите месяц</div>
        <div className={styles.selectsRow}>
          <Select
            variant="default"
            className={styles.selectBox}
            size="sm"
            value={selectedMonthLabel}
            onChange={handleSelectMonth}
            options={dateOptions}
            placeholder="Месяц"
          />
        </div>
      </div>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Сортировать по</div>
        <Select
          variant="default"
          className={styles.selectBox}
          size="sm"
          value={filterFormState.sortValue}
          onChange={handleSortChange}
          options={orderingLabels}
          isLoading={isLoadingOptions}
          hasError={hasErrorOptions}
          placeholder="Выберите сортировку"
        />
      </div>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Фильтровать по</div>
        <div className={styles.filterRow}>
          <Select
            variant="default"
            className={styles.selectBox}
            size="sm"
            value={filterFormState.filterCategory}
            onChange={handleCategoryChange}
            options={categoryOptions}
            placeholder="Выберите"
            isLoading={isLoadingOptions}
            hasError={hasErrorOptions}
          />
          <Select
            variant="default"
            className={styles.selectBox}
            theme={{ dropdown: styles.dropdown }}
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
        <div className={styles.filterRow}>
          <Select
            variant="default"
            className={styles.selectBox}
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
            className={styles.selectBox}
            theme={{ dropdown: styles.dropdown }}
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
      </div>
      <div className={styles.bottomSection}>
        {checkboxOptions.map((option) => (
          <div
            key={option.key}
            className={styles.checkboxOption}
            onClick={() => handleCheckboxOptionClick(option.key)}
          >
            <Checkbox
              size="sm"
              checked={checkboxStates[option.key]}
              onChange={handleCheckboxChange(option.key)}
            />
            <div className={styles.checkboxLabel}>{option.label}</div>
          </div>
        ))}
        <InfoTooltip text="Сбросить всё" position="right">
          <Button
            variant="outline"
            onClick={resetFilterForm}
            size="sm"
            className={styles.clearButton}
          >
            <CrossLit className={styles.clearIcon} color="var(--color-gray-500)" />
          </Button>
        </InfoTooltip>
      </div>
    </div>
  );
};

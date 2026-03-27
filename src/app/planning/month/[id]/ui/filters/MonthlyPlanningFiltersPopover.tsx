'use client';

import styles from '@/components/baseTable/components/baseTable.styles.module.scss';
import Button from '@/shared/ui/button/Button';
import { MultiSelect } from '@/shared/ui/MultiSelect/MultiSelect';
import { Select, SelectVariant } from '@/shared/ui/select-progressive/SelectProgressive';
import React, { useMemo } from 'react';
import type { MonthlyPlanningFilters } from '../../model/types';

type FilterFields = {
  nmId: string[];
  abcCategory: Array<{ title: string; value: string }>;
  strategy: Array<{ title: string; value: string }>;
  mainCluster: Array<{ title: string; value: string }>;
};

export function MonthlyPlanningFiltersPopover({
  filters,
  filterFields,
  allDataLength,
  curDataLength,
  onUpdateFilter,
  onResetFilters,
}: {
  filters: MonthlyPlanningFilters;
  filterFields: FilterFields;
  allDataLength?: number;
  curDataLength?: number;
  onUpdateFilter: (key: keyof MonthlyPlanningFilters, value: string | string[]) => void;
  onResetFilters: () => void;
}) {
  const fromSeasonPlanValue = useMemo(() => {
    if (filters.fromSeasonPlan) return 'Да';
    if (!filters.fromSeasonPlan) return 'Нет';
    return 'Все';
  }, [filters.fromSeasonPlan]);

  return (
    <div className={styles.columnSettingsFilter}>
      <div className={styles.row}>
        <div className={styles.title}>SKU</div>
        <div className={styles.chosenCount}>
          Выбрано {curDataLength ?? 0} из {allDataLength ?? 0}
        </div>
        <MultiSelect
          size="sm"
          variant={SelectVariant.AccentEmphasized}
          options={filterFields.nmId}
          placeholder="Все"
          onSave={(values) => onUpdateFilter('nmId', values)}
          value={filters.nmId ?? []}
        />
      </div>

      <div className={styles.row}>
        <div className={styles.title}>ABC анализ 30Д</div>
        <Select
          noPortal={true}
          size="sm"
          variant={SelectVariant.AccentEmphasized}
          textAlign="left"
          value={filters.abcCategory ?? ''}
          isObject
          onChange={(value: string) => onUpdateFilter('abcCategory', value)}
          options={[{ title: 'Все', value: '' }, ...filterFields.abcCategory]}
          placeholder="Все"
        />
      </div>

      <div className={styles.row}>
        <div className={styles.title}>Стратегия</div>
        <Select
          noPortal={true}
          size="sm"
          variant={SelectVariant.AccentEmphasized}
          textAlign="left"
          value={filters.strategy ?? ''}
          isObject
          onChange={(value: string) => onUpdateFilter('strategy', value)}
          options={[{ title: 'Все', value: '' }, ...filterFields.strategy]}
          placeholder="Все"
        />
      </div>

      <div className={styles.row}>
        <div className={styles.title}>Взять из Плана сезона</div>
        <Select
          noPortal={true}
          size="sm"
          variant={SelectVariant.AccentEmphasized}
          textAlign="left"
          value={fromSeasonPlanValue}
          onChange={(value: string) => {
            if (value === 'Все') onUpdateFilter('fromSeasonPlan', '');
            else onUpdateFilter('fromSeasonPlan', value === 'Да' ? 'true' : 'false');
          }}
          options={['Все', 'Да', 'Нет']}
          placeholder="Все"
        />
      </div>

      <div className={styles.row}>
        <div className={styles.title}>Главный кластер</div>
        <Select
          noPortal={true}
          size="sm"
          variant={SelectVariant.AccentEmphasized}
          textAlign="left"
          value={filters.mainCluster ?? ''}
          isObject
          onChange={(value: string) => onUpdateFilter('mainCluster', value)}
          options={[{ title: 'Все', value: '' }, ...filterFields.mainCluster]}
          placeholder="Все"
        />
      </div>

      <div className={styles.delim} />
      <div className={styles.resetButton}>
        <Button size="sm" onClick={onResetFilters} variant="outline" fullWidth>
          Сбросить
        </Button>
      </div>
    </div>
  );
}

export default MonthlyPlanningFiltersPopover;

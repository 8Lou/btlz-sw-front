import React from 'react';
import styles from './baseTable.styles.module.scss';
import { Select } from '@/shared/ui/select-progressive/SelectProgressive';
import { TableSettingsPropTypes } from '@/components/baseTable/components/TableSettings';
import { MultiSelect } from '@/shared/ui/MultiSelect/MultiSelect';
import Button from '@/shared/ui/button/Button';
import { Row } from '../types';

export const FiltersPopover = <TRow extends Row>({
  curFilters,
  updateFilter,
  resetFilters,
  filterFields,
  allDataLength,
  curDataLength,
}: {
  curFilters: TableSettingsPropTypes<TRow>['curFilters'];
  updateFilter: (key: keyof typeof curFilters, value: string | string[]) => void;
  resetFilters: () => void;
  filterFields: TableSettingsPropTypes<TRow>['filterFields'];
  allDataLength?: number;
  curDataLength?: number;
}) => {
  return (
    <div className={styles.columnSettingsFilter}>
      <div className={styles.row}>
        <div className={styles.title}>SKU</div>
        <div className={styles.chosenCount}>
          Выбрано из {curDataLength} из {allDataLength}
        </div>
        <MultiSelect
          size="sm"
          variant="default"
          options={filterFields.nmId.map((el) => el.value)}
          placeholder="Все"
          onSave={(tagNames) => updateFilter('nmId', tagNames)}
          value={curFilters.nmId}
        />
      </div>
      <div className={styles.row}>
        <div className={styles.title}>Артикулы</div>
        <Select
          noPortal={true}
          size="sm"
          variant="default"
          textAlign="left"
          value={curFilters.vendorCode}
          isObject
          onChange={(value: string) => updateFilter('vendorCode', value)}
          options={[{ title: 'Все', value: '' }, ...filterFields.vendorCode]}
          placeholder="Все"
        />
      </div>
      <div className={styles.row}>
        <div className={styles.title}>Бренды</div>
        <Select
          noPortal={true}
          size="sm"
          variant="default"
          textAlign="left"
          value={curFilters.brand}
          onChange={(value: string) => updateFilter('brand', value)}
          isObject
          options={[{ title: 'Все', value: '' }, ...filterFields.brand]}
          placeholder="Все"
        />
      </div>
      <div className={styles.row}>
        <div className={styles.title}>Категории</div>
        <Select
          noPortal={true}
          size="sm"
          variant="default"
          textAlign="left"
          value={curFilters.subjectName}
          isObject
          onChange={(value: string) => updateFilter('subjectName', value)}
          options={[{ title: 'Все', value: '' }, ...filterFields.subjectName]}
          placeholder="Все"
        />
      </div>
      <div className={styles.row}>
        <div className={styles.title}>Теги</div>
        <Select
          noPortal={true}
          size="sm"
          variant="default"
          textAlign="left"
          value={curFilters.tags}
          isObject
          onChange={(value: string) => updateFilter('tags', value)}
          options={[{ title: 'Все', value: '' }, ...filterFields.tags]}
          placeholder="Все"
        />
      </div>
      <div className={styles.row}>
        <div className={styles.title}>Склейка</div>
        <Select
          noPortal={true}
          size="sm"
          variant="default"
          textAlign="left"
          value={filterFields?.gluing?.find((el) => el.value === curFilters.gluing)?.title || 'Все'}
          onChange={(value: string) => {
            if (value === 'Все') {
              updateFilter('gluing', '');
              return;
            }
            updateFilter('gluing', filterFields?.gluing?.find((el) => el.title === value)!.value);
          }}
          options={['Все', ...filterFields.gluing.map((el) => el.title)]}
          placeholder="Все"
        />
      </div>
      <div className={styles.delim}/>
      <div className={styles.resetButton}>
        <Button size="xxs" onClick={resetFilters} variant="outline">
          Сбросить
        </Button>
      </div>
    </div>
  );
};

export default FiltersPopover;

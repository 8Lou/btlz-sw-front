import React from 'react';
import styles from './baseTable.styles.module.scss';
import { Select } from '@/shared/ui/select/Select';
import { TableSettingsPropTypes } from '@/components/baseTable/components/TableSettings';
import ButtonNew from './ButtonNew';
import { MultiSelect } from '@/shared/ui/MultiSelect/MultiSelect';

export const FiltersPopover = ({
  curFilters,
  updateFilter,
  resetFilters,
  filterFields,
  allDataLength,
  curDataLength,
}: {
  curFilters: TableSettingsPropTypes['curFilters'];
  updateFilter: (key: keyof typeof curFilters, value: string | string[]) => void;
  resetFilters: () => void;
  filterFields: TableSettingsPropTypes['filterFields'];
  allDataLength?: number;
  curDataLength?: number;
}) => {
  return (
    <div className={styles.columnSettingsFilter}>
      <div className={styles.row} style={{ position: 'relative' }}>
        <div className={styles.title}>SKU</div>
        <div className={styles.chosenCount}>
          Выбрано {curDataLength} из
          {allDataLength}
        </div>
        <MultiSelect
          size={'sm'}
          style={{ width: '100%' }}
          variant="default"
          options={filterFields.nmId}
          placeholder="Все товары"
          className="min-w-[150px]"
          onSave={(tagNames) => updateFilter('nmId', tagNames)}
          value={curFilters.nmId}
        />
      </div>
      {/**/}
      <div className={styles.row}>
        <div className={styles.title}>Артикулы</div>
        <Select
          size={'sm'}
          style={{ width: '100%' }}
          variant="default"
          value={curFilters.vendorCode}
          onChange={(value: string) => updateFilter('vendorCode', value)}
          options={['Все Артикулы', ...filterFields.vendorCode]}
          placeholder="Все Артикулы"
          className="min-w-[150px]"
        />
      </div>
      {/**/}
      <div className={styles.row}>
        <div className={styles.title}>Бренды</div>
        <Select
          size={'sm'}
          style={{ width: '100%' }}
          variant="default"
          value={curFilters.brand}
          onChange={(value: string) => updateFilter('brand', value)}
          options={['Все Бренды', ...filterFields.brand]}
          placeholder="Все Бренды"
          className="min-w-[150px]"
        />
      </div>
      {/**/}
      <div className={styles.row}>
        <div className={styles.title}>Категории</div>
        <Select
          size={'sm'}
          style={{ width: '100%' }}
          variant="default"
          value={curFilters.subjectName}
          onChange={(value: string) => updateFilter('subjectName', value)}
          options={['Все Категории', ...filterFields.subjectName]}
          placeholder="Все Катергории"
          className="min-w-[150px]"
        />
      </div>
      <div className={styles.row} style={{ marginBottom: 20 }}>
        <div className={styles.title}>Теги</div>
        <Select
          size={'sm'}
          style={{ width: '100%' }}
          variant="default"
          value={curFilters.tags}
          onChange={(value: string) => updateFilter('tags', value)}
          options={['Все Теги', ...filterFields.tags]}
          placeholder="Все Теги"
          className="min-w-[150px]"
        />
      </div>
      <div className={styles.row} style={{ marginBottom: 20 }}>
        <div className={styles.title}>Склейка</div>
        <Select
          size={'sm'}
          style={{ width: '100%' }}
          variant="default"
          value={curFilters.tags}
          onChange={(value: string) => updateFilter('gluing', value)}
          options={['Все', 'Склейка 1', 'Склейка 2']}
          placeholder="Склейка"
          className="min-w-[150px]"
        />
      </div>
      <div className={styles.delim}></div>
      <div style={{ height: '10px' }} />
      <div className={styles.row}>
        <ButtonNew onClick={resetFilters} style={{ width: '100%' }} variant={'outline'}>
          Сбросить
        </ButtonNew>
      </div>
    </div>
  );
};

export default FiltersPopover;
import styles from '@/components/baseTable/components/baseTable.styles.module.scss';
import { Select } from '@/shared/ui/atoms/select';
import Button from '@/shared/ui/button/Button';
import { useMemo } from 'react';
import type { filterFields, frontFilters } from '../../model';

// TODO: Вернуть Select по nmId, когда он будет исправлен
export const UnitFiltersPopover = ({
  filters,
  filterFields,
  isLoading,
  // allDataLength,
  // curDataLength,
  onUpdateFilter,
  onResetFilters,
}: {
  filters: frontFilters;
  filterFields: filterFields;
  isLoading?: boolean;
  allDataLength?: number;
  curDataLength?: number;
  onUpdateFilter: (key: keyof typeof filters, value: string | string[]) => void;
  onResetFilters: () => void;
}) => {
  // const nmIdOptions = filterFields.nmId;
  const vendorCodeOptions = useMemo(
    () => [{ title: 'Все', value: '' }, ...filterFields.vendorCode],
    [filterFields],
  );
  const brandOptions = useMemo(
    () => [{ title: 'Все', value: '' }, ...filterFields.brand],
    [filterFields],
  );
  const subjectNameOptions = useMemo(
    () => [{ title: 'Все', value: '' }, ...filterFields.subjectName],
    [filterFields],
  );
  const tagsOptions = useMemo(
    () => [{ title: 'Все', value: '' }, ...filterFields.tags],
    [filterFields],
  );
  const gluingOptions = useMemo(
    () => [{ title: 'Все', value: '' }, ...filterFields.gluing],
    [filterFields],
  );

  return (
    <div className={styles.columnSettingsFilter}>
      {/* <div className={styles.row}>
        <div className={styles.title}>SKU</div>
        <div className={styles.chosenCount}>
          Выбрано из {curDataLength} из {allDataLength}
        </div>

        <Select
          size="sm"
          getOptionLabel={(o) => o.title}
          value={nmIdOptions.filter((option) => filters.nmId.includes(option.value))}
          isMulti={true}
          onChange={(value) => {
            onUpdateFilter(
              'nmId',
              value.map((v) => v.value),
            );
          }}
          options={nmIdOptions}
          placeholder="Все"
        />
      </div> */}
      <div className={styles.row}>
        <div className={styles.title}>Артикулы</div>
        <Select
          size="sm"
          getOptionLabel={(o) => o.title}
          value={vendorCodeOptions.find((option) => option.value === filters.vendorCode)}
          isMulti={false}
          onChange={(value) => onUpdateFilter('vendorCode', value!.value)}
          options={vendorCodeOptions}
          placeholder="Все"
          isDisabled={isLoading}
        />
      </div>
      <div className={styles.row}>
        <div className={styles.title}>Бренды</div>
        <Select
          size="sm"
          getOptionLabel={(o) => o.title}
          value={brandOptions.find((option) => option.value === filters.brand)}
          onChange={(value) => onUpdateFilter('brand', value!.value)}
          isMulti={false}
          options={brandOptions}
          placeholder="Все"
          isDisabled={isLoading}
        />
      </div>
      <div className={styles.row}>
        <div className={styles.title}>Категории</div>
        <Select
          size="sm"
          getOptionLabel={(o) => o.title}
          value={subjectNameOptions.find((option) => option.value === filters.subjectName)}
          isMulti={false}
          onChange={(value) => onUpdateFilter('subjectName', value!.value)}
          options={subjectNameOptions}
          placeholder="Все"
          isDisabled={isLoading}
        />
      </div>
      <div className={styles.row}>
        <div className={styles.title}>Теги</div>
        <Select
          size="sm"
          getOptionLabel={(o) => o.title}
          value={tagsOptions.find((option) => option.value === filters.tags)}
          isMulti={false}
          onChange={(value) => onUpdateFilter('tags', value!.value)}
          options={tagsOptions}
          placeholder="Все"
          isDisabled={isLoading}
        />
      </div>
      <div className={styles.row}>
        <div className={styles.title}>Склейка</div>
        <Select
          size="sm"
          getOptionLabel={(o) => o.title}
          value={gluingOptions.find((option) => option.value === filters.gluing)}
          onChange={(value) => {
            if (value?.value === '') {
              onUpdateFilter('gluing', '');
              return;
            }
            onUpdateFilter(
              'gluing',
              filterFields?.gluing?.find((el) => el.value === value?.value)!.value,
            );
          }}
          isMulti={false}
          options={gluingOptions}
          placeholder="Все"
          isDisabled={isLoading}
        />
      </div>
      <div className={styles.delim} />
      <div className="mt-6">
        <Button size="sm" onClick={onResetFilters} variant="outline" fullWidth>
          Сбросить
        </Button>
      </div>
    </div>
  );
};

export default UnitFiltersPopover;

import React, { Dispatch, SetStateAction, useEffect, useState } from 'react';
import styles from './baseTable.styles.module.scss';
import GearSixIcon from '../../../../public/images/icons/Gear.SixIcon';
import Modal from '@/shared/ui/modal/Modal';
import { Column, ColumnName, Row } from '@/components/baseTable/types';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import Popover from '@/shared/ui/popover/PopoverWithTrigger';
import FiltersPopover from '@/components/baseTable/components/FiltersPopover';
import ColumnsSettingsContent from '@/components/baseTable/components/ColumnsSettingsContent';
import PlusIcon from '../../../../public/images/icons/PlusIcon';
import ImportFIleModal from '@/components/baseTable/components/ImportFIleModal';
import { Select } from '@/shared/ui/select/Select';
import { useBaseTableContext } from '@/components/baseTable/BaseTableContext';
import Button from '@/shared/ui/button/Button';
import { filterFields, frontFilters } from '@/app/unit/types';
import SecondFilterIcon from '@/public/images/icons/SecondFilterIcon';
import { useCabinets } from '@/hooks/useCabinets';

export type TableSettingsPropTypes<TRow extends Row> = {
  columns: Column<TRow>[];
  currentColumns: ColumnName<TRow>[];
  setCurrentColumns: Dispatch<SetStateAction<ColumnName<TRow>[]>>;
  curFilters: frontFilters;
  setCurFilters: Dispatch<
    SetStateAction<{
      nmId: string[];
      vendorCode: string;
      brand: string;
      subjectName: string;
      tags: string;
      gluing: string;
    }>
  >;
  filterFields: filterFields;
  allDataLength?: number;
  curDataLength?: number;
};

const TableSettings = <TRow extends Row>({
  columns,
  currentColumns,
  setCurrentColumns,
  curFilters,
  setCurFilters,
  filterFields,
  allDataLength,
  curDataLength,
}: TableSettingsPropTypes<TRow>) => {
  const [columnsModal, setColumnsModal] = useState<boolean>(false);
  const { cabinets } = useCabinets();
  const [isOpenImportFile, setIsOpenImportFile] = useState<boolean>(false);
  const { selectedCabinetSid, setSelectedCabinetSid } = useBaseTableContext();
  const [settingsVisible, setSettingsVisible] = useState<boolean>(false);
  const [filterVisible, setFilterVisible] = useState<boolean>(false);

  const updateColumns = (str: ColumnName<TRow>) => {
    const arr: ColumnName<TRow>[] = [...currentColumns];
    const index = arr.indexOf(str);
    if (index === -1) {
      arr.push(str);
    } else {
      arr.splice(index, 1);
    }
    setCurrentColumns(arr);
  };

  useEffect(() => {
    if (selectedCabinetSid) {
      try {
        localStorage.setItem('wb:lastSid', String(selectedCabinetSid));
      } catch (e) {
        console.warn('Failed to save cabinet sid to localStorage:', e);
      }
    }
  }, [selectedCabinetSid]);

  const updateFilter = (key: keyof typeof curFilters, value: string | string[]) => {
    setCurFilters({
      ...curFilters,
      [key]: value.includes('Все ') ? '' : value,
    });
  };
  const resetFilters = () => {
    setCurFilters({
      nmId: [] as string[],
      vendorCode: '',
      brand: '',
      subjectName: '',
      tags: '',
      gluing: '',
    });
  };

  return (
    <div className={styles.tableSettings}>
      <div className={styles.left}>
          <Select
            size="sm"
            width={250}
            value={String(selectedCabinetSid) || 'Все'}
            onChange={(val: string) => {
              setSelectedCabinetSid(val.includes('Все') ? '' : val);
            }}
            options={['Все', ...cabinets.map((cab) => String(cab.sid))]}
            renderOption={(sid: string) => {
              if (sid === 'Все') return 'Все';
              const cab = cabinets.find((c) => String(c.sid) === sid);
              return cab ? cab.name : sid;
            }}
            placeholder="Выберите кабинет"
          />
          <Popover
            trigger='click'
            placement='bottom'
            visible={filterVisible}
            clickOutSideClb={() => setFilterVisible(false)}
            content={
              <FiltersPopover
                curFilters={curFilters}
                updateFilter={updateFilter}
                resetFilters={resetFilters}
                filterFields={filterFields}
                allDataLength={allDataLength}
                curDataLength={curDataLength}
              />
            }
          >
            <Button
              onClick={() => setFilterVisible(true)}
              className={`${styles.filterButton} ${filterVisible ? styles.isActive : ''}`}
              size='xxs'
              variant='outline'
            >
              <div className={styles.buttonMargin}>
                <SecondFilterIcon />
              </div>
              Фильтр
            </Button>
          </Popover>
      </div>
      <div className={styles.right}>
        <Popover
          trigger='click'
          visible={settingsVisible}
          clickOutSideClb={() => setSettingsVisible(false)}
          placement='bottom'
          content={
            <ColumnsSettingsContent
              columns={columns}
              setCurrentColumns={setCurrentColumns}
              currentColumns={currentColumns}
            />
          }
        >
          <Button
            onClick={() => setSettingsVisible(true)}
            className={`${styles.gearButton} ${settingsVisible ? styles.isActive : ''}`}
            size='xxs'
            variant='outline'
          >
            <GearSixIcon width={14} height={16} />
          </Button>
        </Popover>
        <Button
          className={styles.buttonEbat}
          size='xxs'
          onClick={() => setIsOpenImportFile(true)}
          variant='primary'
        >
          <div className={styles.buttonMargin}>
            <PlusIcon width={14} height={14} color={'#fff'} />
          </div>
          Загрузить файл
        </Button>
      </div>
      <Modal isOpen={columnsModal} onClose={() => setColumnsModal(false)} title="Колонки">
        <div className={styles.columnSettingsModal}>
          {columns.map((column, i) => {
            return (
              <div className={styles.columnSetting} key={`${column.id}-${i}`}>
                <div className={styles.title}>{column.title}</div>
                <div>
                  <Checkbox
                    size="sm"
                    checked={currentColumns.includes(column.id as ColumnName<TRow>)}
                    onChange={() => {
                      updateColumns(column.id as ColumnName<TRow>);
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Modal>
      <ImportFIleModal isOpen={isOpenImportFile} onClose={setIsOpenImportFile} />
    </div>
  );
};

export default TableSettings;

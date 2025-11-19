import React, { Dispatch, SetStateAction, useEffect, useState } from 'react';
import styles from './baseTable.styles.module.scss';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import GearSixIcon from '../../../../public/images/icons/Gear.SixIcon';
import Modal from '@/shared/ui/modal/Modal';
import { Column } from '@/components/baseTable/types';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import Popover from '@/shared/ui/popover/PopoverWithTrigger';
import FiltersPopover from '@/components/baseTable/components/FiltersPopover';
import ColumnsSettingsContent from '@/components/baseTable/components/ColumnsSettingsContent';
import PlusIcon from '../../../../public/images/icons/PlusIcon';
import FilterIcon from '../../../../public/images/icons/FilterIcon';
import ImportFIleModal from '@/components/baseTable/components/ImportFIleModal';
import { Select } from '@/shared/ui/selectProgressive/SelectProgressive';
import { useBaseTableContext } from '@/components/baseTable/BaseTableContext';
import Button from '@/shared/ui/button/Button';
import { filterFields, frontFilters } from '@/app/unit/components/unitTypes';

export type TableSettingsPropTypes = {
  columns: Column[];
  currentColumns: string[];
  setCurrentColumns: Dispatch<SetStateAction<string[]>>;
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

const TableSettings = ({
  columns,
  currentColumns,
  setCurrentColumns,
  curFilters,
  setCurFilters,
  filterFields,
  allDataLength,
  curDataLength,
}: TableSettingsPropTypes) => {
  const [columnsModal, setColumnsModal] = useState<boolean>(false);
  const { workspace } = useWorkspace();
  const [isOpenImportFile, setIsOpenImportFile] = useState<boolean>(false);
  const { selectedCabinetSid, setSelectedCabinetSid } = useBaseTableContext();
  const [settingsVisible, setSettingsVisible] = useState<boolean>(false);
  const [filterVisible, setFilterVisible] = useState<boolean>(false);

  const updateColumns = (str: string) => {
    const arr = [...currentColumns];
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
        <div>
          <Select
            width={'100%'}
            variant="default"
            value={String(selectedCabinetSid) || 'Все'}
            onChange={(val: string) => {
              setSelectedCabinetSid(val.includes('Все') ? '' : val);
            }}
            options={['Все', ...(workspace?.wbCabinet?.map((cab) => String(cab.sid)) || [])]}
            renderOption={(sid: string) => {
              const cab = workspace?.wbCabinet?.find((c) => String(c.sid) === sid);
              return cab ? cab.name : sid;
            }}
            placeholder="Выберите кабинет"
          />
        </div>
      </div>
      <div className={styles.right}>
        <Popover
          trigger={'click'}
          visible={settingsVisible}
          clickOutSideClb={() => setSettingsVisible(false)}
          placement={'bottom'}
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
            size={'xs'}
            variant="outline"
          >
            <GearSixIcon width={14} height={14} />
          </Button>
        </Popover>
        <Popover
          trigger={'click'}
          placement={'bottom'}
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
            size={'xs'}
            variant="outline"
          >
            <div className={styles.buttonMargin}>
              <FilterIcon />
            </div>
            Фильтр
          </Button>
        </Popover>
        <Button
          className={styles.buttonEbat}
          size={'xs'}
          onClick={() => setIsOpenImportFile(true)}
          variant="primary"
        >
          <div className={styles.buttonMargin}>
            <PlusIcon width={14} height={14} color={'#fff'} />
          </div>
          Загрузить файл
        </Button>
      </div>
      <Modal isOpen={columnsModal} onClose={() => setColumnsModal(false)} title="Колонки">
        <div className={styles.columnSettingsModal}>
          {columns.map((column: Column, i) => {
            return (
              <div className={styles.columnSetting} key={`${column.id}-${i}`}>
                <div className={styles.title}>{column.title}</div>
                <div>
                  <Checkbox
                    size="sm"
                    checked={currentColumns.includes(column.id)}
                    onChange={() => {
                      updateColumns(column.id);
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

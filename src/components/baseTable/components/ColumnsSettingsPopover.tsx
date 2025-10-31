import React, { useMemo, useState } from 'react';
import styles from './baseTable.styles.module.scss';
import { Column } from '@/components/baseTable/types';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import { TableSettingsPropTypes } from '@/components/baseTable/components/TableSettings';
import Input from '@/shared/ui/input/Input';
import ButtonNew from '@/components/baseTable/components/ButtonNew';

const ColumnsSettingsPopover = ({
  // updateColumns,
  columns,
  currentColumns,
  setCurrentColumns,
}: {
  columns: TableSettingsPropTypes['columns'];
  // updateColumns: (val: string) => void;
  currentColumns: TableSettingsPropTypes['currentColumns'];
  setCurrentColumns: TableSettingsPropTypes['setCurrentColumns'];
}) => {
  const [searchCols, setSearchCol] = useState('');
  const [selectedColumns, setSelectedColumns] = useState(currentColumns);

  const filteredCols = useMemo(() => {
    return columns.filter((column: Column) => {
      return column.title?.includes(searchCols) || column.groupId === searchCols;
    });
  }, [columns, searchCols]);

  const updateColumns = (str: string) => {
    const arr = [...selectedColumns];
    const index = arr.indexOf(str);
    if (index === -1) {
      arr.push(str);
    } else {
      arr.splice(index, 1);
    }
    setSelectedColumns(arr);
  };

  const applyHandler = () => {
    setCurrentColumns(selectedColumns);
  };

  const resetHandler = () => {
    const ids = columns.map((col) => col.id);
    setSelectedColumns(ids);
    setCurrentColumns(ids);
  };

  return (
    <div className={styles.columnSettingsPopover}>
      <div className={`${styles.searchWp}`}>
        <Input
          placeholder={'Поиск столбцов'}
          style={{ height: 32, marginBottom: 6 }}
          onChange={(e) => {
            setSearchCol(e.target.value);
          }}
        />
      </div>
      <div className={styles.delim}></div>
      <div style={{ marginBottom: 10 }}></div>
      <div className={styles.columnsSettingsWp}>
        {filteredCols.map((column: Column, i) => {
          return (
            <div className={styles.columnSetting} key={`${column.id}-${i}`}>
              <div className={styles.checkBox}>
                <Checkbox
                  size="sm"
                  checked={selectedColumns.includes(column.id)}
                  onChange={() => {
                    updateColumns(column.id);
                  }}
                />
              </div>
              <div className={styles.title}>{column.title}</div>
            </div>
          );
        })}
      </div>
      <div className={styles.delim}></div>
      <div style={{ marginBottom: 15 }}></div>
      <div className={styles.columnsSettingsButtons}>
        <ButtonNew onClick={applyHandler} variant={'primary'}>
          Применить
        </ButtonNew>
        <ButtonNew onClick={resetHandler} variant={'outline'}>
          Сбросить
        </ButtonNew>
      </div>
    </div>
  );
};

export default ColumnsSettingsPopover;
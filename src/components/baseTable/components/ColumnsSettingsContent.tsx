import React, { useMemo, useState } from 'react';
import styles from './baseTable.styles.module.scss';
import { Column } from '@/components/baseTable/types';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import { TableSettingsPropTypes } from '@/components/baseTable/components/TableSettings';
import Input from '@/shared/ui/input/Input';
import Button from '@/shared/ui/button/Button';
import baseTableStyles from '@/components/baseTable/components/baseTable.styles.module.scss';
import SearchIcon from '@/public/images/icons/SearchIcon';

const ColumnsSettingsContent = ({
  columns,
  currentColumns,
  setCurrentColumns,
}: {
  columns: TableSettingsPropTypes['columns'];
  currentColumns: TableSettingsPropTypes['currentColumns'];
  setCurrentColumns: TableSettingsPropTypes['setCurrentColumns'];
}) => {
  const [searchCols, setSearchCol] = useState('');
  const [selectedColumns, setSelectedColumns] = useState(currentColumns);

  const filteredCols = useMemo(() => {
    return columns.filter((column: Column) => {
      if (column.isDelim) return false;
      return (
        column.title?.toLowerCase().includes(searchCols.toLowerCase()) ||
        column.groupId?.toLowerCase() === searchCols.toLowerCase()
      );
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
    const allIds = columns.map((col) => col.id);
    const nonDelimIds = allIds.filter((id, index) => {
      const col = columns[index];
      return col && !col.isDelim;
    });
    setSelectedColumns(nonDelimIds);
    setCurrentColumns(allIds);
  };

  return (
    <div className={styles.columnSettingsPopover}>
      <div className={`${styles.searchWp} ${baseTableStyles.search}`}>
        <div className={baseTableStyles.searchIcon}>
          <SearchIcon />
        </div>
        <Input
          height={32}
          withIcon={true}
          placeholder="Поиск столбцов"
          onChange={(e) => {
            setSearchCol(e.target.value);
          }}
        />
      </div>
      <div className={styles.delim}></div>
      <div className={styles.columnsSettingsWp}>
        {filteredCols.map((column: Column, i) => {
          return (
            <div
              className={styles.columnSetting}
              key={`${column.id}-${i}`}
              onClick={() => {
                updateColumns(column.id);
              }}
            >
              <div className={styles.checkBox}>
                <Checkbox
                  size="sm"
                  checked={selectedColumns.includes(column.id)}
                  onChange={() => {
                    updateColumns(column.id);
                  }}
                />
              </div>
              <div className={styles.title}>
                {column.title}
                {column.chapter ? ' ' + column.chapter : ''}
              </div>
            </div>
          );
        })}
      </div>
      <div className={styles.delim} />
      <div className={styles.columnsSettingsButtons}>
        <Button size={'xxs'} onClick={applyHandler} variant={'primary'}>
          Применить
        </Button>
        <Button size={'xxs'} onClick={resetHandler} variant={'outline'}>
          Сбросить
        </Button>
      </div>
    </div>
  );
};

export default ColumnsSettingsContent;

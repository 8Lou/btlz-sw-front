import React from 'react';
import styles from './baseTable.styles.module.scss';
import { Column } from '@/components/baseTable/types';
import HeaderCell from '@/components/baseTable/components/HeaderCell';
import HeaderGroups, { Group } from '@/components/baseTable/components/groups';

type PropsType = {
  fixedCols: Column[];
  scrolledCols: Column[];
  groups: Group[];
  sortFn: (val: string) => void;
  curSortValue: string;
  curSort: boolean;
  fixedGap: number;
};

const TableHead = ({
  fixedCols,
  scrolledCols,
  groups,
  sortFn,
  curSortValue,
  curSort,
  fixedGap,
}: PropsType) => {
  const allWidth = [...scrolledCols].reduce((acc, col) => acc + col.width, 0);

  return (
    <div style={{ width: allWidth, paddingTop: 1, background: 'white' }}>
      <div className={styles.tableHead}>
        {/* Groups колонок */}
        <HeaderGroups width={allWidth} groupsGap={fixedGap} groups={groups} />
        {/**/}
        {/* Фиксированные колонки */}
        <div className={styles.fixedColsWp}>
          {fixedCols.map((col: Column, i) => (
            <HeaderCell
              curSort={curSort}
              curSortValue={curSortValue}
              sortFn={sortFn}
              key={`${col.id}-${i}`}
              col={col}
            />
          ))}
        </div>
        {/* SCROLL */}
        <div style={{ display: 'flex' }}>
          {scrolledCols.map((col: Column, i) => (
            <HeaderCell
              curSort={curSort}
              curSortValue={curSortValue}
              sortFn={sortFn}
              key={`${col.id}-${i}`}
              col={col}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default TableHead;

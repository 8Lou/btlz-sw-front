import React from 'react';
import { Column, Row } from '@/components/baseTable/types';
import styles from '@/components/baseTable/components/baseTable.styles.module.scss';
import TableCell from '@/components/baseTable/components/TableCell';
import TableHead from '@/components/baseTable/components/TableHead';
import { Group } from '@/components/baseTable/components/groups';

type PropsType = {
  width: number;
  pageData?: Row[];
  scrollableColumns: Column[];
  fixedColumns: Column[];
  revalidate?: () => void;
  tableWpDimensions: { width: number; height: number };
  groups: Group[];
  sortFn: (val: string) => void;
  curSortValue: string;
  curSort: boolean;
};

const TableBody = ({
  width,
  pageData,
  fixedColumns,
  scrollableColumns,
  revalidate,
  tableWpDimensions,
  groups,
  curSortValue,
  curSort,
  sortFn,
}: PropsType) => {
  const fixedGap = (fixedColumns[0]?.width || 0) + (fixedColumns[1]?.width || 0);
  const scrollWidth = tableWpDimensions.width - fixedGap;
  const tableWidth = width - fixedGap;

  return (
    <div style={{ width: width, display: 'flex' }}>
      <div className={styles.fixedColsWp} style={{ flexDirection: 'column' }}>
        <TableHead
          scrolledCols={[]}
          fixedCols={fixedColumns}
          sortFn={sortFn}
          groups={groups}
          curSortValue={curSortValue}
          curSort={curSort}
          fixedGap={fixedGap}
        ></TableHead>
        {pageData?.map((row: Row, rowIndex: number) => (
          <div
            key={rowIndex}
            style={{
              display: 'flex',
              // borderTop: '1px solid #c9ccd5',
              // чтобы фиксированные колонки оставались на месте при горизонтальном скролле
              position: 'relative',
              height: '60px',
            }}
          >
            {fixedColumns.map((col, i) => (
              <TableCell
                revalidate={revalidate}
                key={`${col.id}-${row[col.id]}-${i}`}
                row={row}
                col={col}
              />
            ))}
          </div>
        ))}
      </div>
      <div style={{ width: scrollWidth, overflow: 'auto' }}>
        <TableHead
          fixedCols={[]}
          scrolledCols={scrollableColumns}
          sortFn={sortFn}
          groups={groups}
          curSortValue={curSortValue}
          curSort={curSort}
          fixedGap={fixedGap}
        ></TableHead>
        {pageData?.map((row: Row, rowIndex: number) => (
          <div
            key={rowIndex}
            style={{
              display: 'flex',
              // borderTop: '1px solid #c9ccd5',
              // чтобы фиксированные колонки оставались на месте при горизонтальном скролле
              position: 'relative',
              height: '60px',
              width: tableWidth + 23,
            }}
          >
            {/* Фиксированные колонки */}
            {/* Скролл колонки */}
            <div style={{ display: 'flex', width: tableWidth }}>
              {scrollableColumns.map((col, i) => (
                <TableCell
                  revalidate={revalidate}
                  key={`${col.id}-${row[col.id]}-${i}`}
                  row={row}
                  col={col}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TableBody;
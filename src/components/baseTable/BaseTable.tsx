'use client';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BaseTableProps, Column } from '@/components/baseTable/types';
import TableBody from '@/components/baseTable/components/TableBody';
import TableSettings from '@/components/baseTable/components/TableSettings';
import { useTable } from '@/components/baseTable/hooks';
import Pagination from '@/components/baseTable/components/Pagination';
import styles from './components/baseTable.styles.module.scss';

function BaseTable({ columns, data, revalidate }: BaseTableProps) {
  const filteredColumns = useMemo(() => {
    return columns.filter((column) => !column.isDelim);
  }, [columns]);
  const {
    updateSort,
    curFilters,
    setCurFilters,
    currentColumns,
    setCurrentColumns,
    fixedColumns,
    scrollableColumns,
    filterFields,
    allWidth,
    groups,
    pagination,
    pageData,
    curSortValue,
    curSort,
    filteredData,
  } = useTable(data, columns);

  const { handlePageChange, handlePageSizeChange, page, pageSize, pageCount } = pagination;
  const tableWpRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (tableWpRef.current) {
      const rect = tableWpRef.current.getBoundingClientRect();
      setDimensions({
        width: rect.width,
        height: rect.height,
      });
    }
  }, []);

  return (
    <div ref={tableWpRef} className={styles.tableWp}>
      <TableSettings
        columns={filteredColumns}
        currentColumns={currentColumns}
        setCurrentColumns={setCurrentColumns}
        curFilters={curFilters}
        setCurFilters={setCurFilters}
        filterFields={filterFields}
        allDataLength={data.length}
        curDataLength={filteredData.length}
      />
      <div className={styles.tableInner}>
        {/* Заголовок колонок */}
        {/*<TableHead
          fixedCols={fixedColumns}
          scrolledCols={scrollableColumns}
          sortFn={updateSort}
          groups={groups}
          curSortValue={curSortValue}
          curSort={curSort}
        />*/}

        <TableBody
          fixedColumns={fixedColumns as Column[]}
          scrollableColumns={scrollableColumns}
          width={allWidth}
          pageData={pageData}
          revalidate={revalidate}
          tableWpDimensions={dimensions}
          sortFn={updateSort}
          groups={groups}
          curSortValue={curSortValue}
          curSort={curSort}
        />
      </div>
      <Pagination
        handlePageChange={handlePageChange}
        page={page}
        pageCount={pageCount}
        handlePageSizeChange={handlePageSizeChange}
        pageSize={pageSize}
      />
    </div>
  );
}

export default BaseTable;

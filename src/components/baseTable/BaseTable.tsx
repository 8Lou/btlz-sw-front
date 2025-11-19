'use client';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BaseTableProps, Column } from '@/components/baseTable/types';
import TableBody from '@/components/baseTable/components/TableBody';
import TableSettings from '@/components/baseTable/components/TableSettings';
import styles from './components/baseTable.styles.module.scss';
import Spinner from '@/shared/ui/spinner/Spinner';

function BaseTable({
  columns,
  revalidate,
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
  pageData,
  curSortValue,
  curSort,
  isLoadingData,
  enrichPageData,
  totalData,
}: BaseTableProps) {
  const filteredColumns = useMemo(() => {
    return columns.filter((column) => !column.isDelim);
  }, [columns]);

  const tableWpRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!tableWpRef.current) return;

    const updateDimensions = () => {
      const rect = tableWpRef.current!.getBoundingClientRect();
      setDimensions({
        width: rect.width,
        height: rect.height,
      });
    };
    updateDimensions();
    window.addEventListener('resize', updateDimensions);

    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  return (
    <div ref={tableWpRef} className={styles.tableWp}>
      {isLoadingData ? (
        <div className={styles.tableLoader}>
          <Spinner size="18" color="#fff" />
        </div>
      ) : null}
      <TableSettings
        columns={filteredColumns}
        currentColumns={currentColumns}
        setCurrentColumns={setCurrentColumns}
        curFilters={curFilters}
        setCurFilters={setCurFilters}
        filterFields={filterFields}
        allDataLength={totalData}
        curDataLength={pageData.length}
      />
      <div className={styles.tableInner}>
        <TableBody
          fixedColumns={fixedColumns as Column[]}
          scrollableColumns={scrollableColumns}
          width={allWidth}
          pageData={pageData}
          revalidate={revalidate}
          tableWpDimensions={dimensions}
          groups={groups}
          sortFn={updateSort}
          curSort={curSort}
          curSortValue={curSortValue}
          enrichPageData={enrichPageData}
        />
      </div>
    </div>
  );
}

export default BaseTable;

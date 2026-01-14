'use client';
import TableBody from '@/components/baseTable/components/TableBody';
import TableSettings from '@/components/baseTable/components/TableSettings';
import { BaseTableProps, Row } from '@/components/baseTable/types';
import Spinner from '@/shared/ui/spinner/Spinner';
import { useEffect, useRef, useState } from 'react';
import { mergeRefs } from 'react-merge-refs';
import styles from './components/baseTable.styles.module.scss';

function BaseTable<TRow extends Row>({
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
  onOptimisticUpdate,
  ref,
}: BaseTableProps<TRow>) {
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
    <div ref={mergeRefs([ref, tableWpRef])} className={styles.tableWp}>
      {isLoadingData ? (
        <div className={styles.tableLoader}>
          <Spinner size="18" color="#fff" />
        </div>
      ) : null}
      <TableSettings
        columns={columns}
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
          fixedColumns={fixedColumns}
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
          onOptimisticUpdate={onOptimisticUpdate}
        />
      </div>
    </div>
  );
}

export default BaseTable;

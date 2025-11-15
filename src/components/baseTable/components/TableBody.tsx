import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useVirtualizer, type VirtualItem } from '@tanstack/react-virtual';
import { Column, Row } from '@/components/baseTable/types';
import styles from '@/components/baseTable/components/baseTable.styles.module.scss';
import TableCell from '@/components/baseTable/components/TableCell';
import TableHead from '@/components/baseTable/components/TableHead';
import { Group } from '@/components/baseTable/components/groups';
import useClickOutside from '@/hooks/useClickOutside';
import { defaultItemsLength } from '@/app/unit/components/UnitMain';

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
  enrichPageData: (value: number) => void;
};

const ROW_HEIGHT = 60;
const DEBOUNCE_DELAY = 100;

const VirtualRows = React.memo(function VirtualRows({
  virtualItems,
  data,
  columns,
  revalidate,
  width,
  onSelectCell,
  selectedCell,
}: {
  virtualItems: VirtualItem[];
  data: Row[];
  columns: Column[];
  onSelectCell: (rowIndex: number, col: Column) => void;
  selectedCell: string;
  revalidate?: () => void;
  width?: number;
}) {
  return (
    <>
      {virtualItems.map((virtualRow, i) => {
        const row = data[virtualRow.index];
        return (
          <div
            key={virtualRow.key}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: width ?? '100%',
              height: virtualRow.size,
              transform: `translateY(${virtualRow.start}px)`,
              display: 'flex',
            }}
          >
            {columns.map((col, idx) => (
              <TableCell
                key={`${col.id}-${virtualRow.index}-${idx}`}
                row={row}
                col={col}
                revalidate={revalidate}
                rowIndex={i}
                onSelectCell={onSelectCell}
                selectedCell={selectedCell}
              />
            ))}
          </div>
        );
      })}
    </>
  );
});

const TableBody = ({
  width,
  pageData = [],
  fixedColumns,
  scrollableColumns,
  revalidate,
  tableWpDimensions,
  groups,
  curSortValue,
  curSort,
  sortFn,
  enrichPageData,
}: PropsType) => {
  const fixedGap = useMemo(
    () => (fixedColumns[0]?.width || 0) + (fixedColumns[1]?.width || 0),
    [fixedColumns],
  );
  const scrollWidth = useMemo(
    () => tableWpDimensions.width - fixedGap,
    [tableWpDimensions.width, fixedGap],
  );
  const tableWidth = useMemo(() => width - fixedGap, [width, fixedGap]);

  const [lastLoadedIdx, setLastLoadedIdx] = useState<number>(-1);
  const [debouncedScrollTop, setDebouncedScrollTop] = useState(0);
  const [selectedCell, setSelectedCell] = useState('');
  const pageDataLengthRef = useRef<number>(0);
  /**/
  const wrapperRef = useRef<HTMLDivElement>(null);
  useClickOutside(wrapperRef, () => setSelectedCell(''));

  useEffect(() => {
    pageDataLengthRef.current = pageData?.length || 0;
  }, [pageData]);

  const parentRef = useRef<HTMLDivElement>(null);
  const fixedRef = useRef<HTMLDivElement>(null);
  const debounceTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const rowVirtualizer = useVirtualizer({
    count: pageData.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 30,
  });

  useEffect(() => {
    const scrollElement = parentRef.current;
    const fixedElement = fixedRef.current;
    if (!scrollElement || !fixedElement) return;

    const onScroll = () => {
      fixedElement.scrollTop = scrollElement.scrollTop;

      if (debounceTimeout.current) clearTimeout(debounceTimeout.current);

      debounceTimeout.current = setTimeout(() => {
        setDebouncedScrollTop(scrollElement.scrollTop);
      }, DEBOUNCE_DELAY);
    };

    scrollElement.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      scrollElement.removeEventListener('scroll', onScroll);
      if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
    };
  }, []);

  const visibleHeight = parentRef.current?.clientHeight || 0;
  const bottomIndex = Math.floor((debouncedScrollTop + visibleHeight) / ROW_HEIGHT) - 1;

  useEffect(() => {
    if (
      bottomIndex !== lastLoadedIdx &&
      pageDataLengthRef.current &&
      pageDataLengthRef.current > defaultItemsLength - 1 &&
      bottomIndex + 2 >= pageDataLengthRef.current - 1
    ) {
      enrichPageData(bottomIndex);
      setLastLoadedIdx(bottomIndex);
    }
  }, [bottomIndex, lastLoadedIdx, enrichPageData]);

  const onSelectCell = (rowIndex: number, col: Column) => {
    setSelectedCell(`${rowIndex}-${col.id}`);
  };

  return (
    <div ref={wrapperRef} style={{ width, display: 'flex', height: tableWpDimensions.height - 50 }}>
      {/* Левая колонка */}
      <div
        ref={fixedRef}
        className={styles.fixedColsWp}
        style={{
          flexDirection: 'column',
          overflow: 'hidden',
          width: fixedGap,
          position: 'relative',
          zIndex: 20,
          height: 'calc(100% - 18px)',
          paddingBottom: 18,
          background: '#F9F9F9',
        }}
      >
        <div className={styles.tableBodyInner}>
          <TableHead
            scrolledCols={[]}
            fixedCols={fixedColumns}
            sortFn={sortFn}
            groups={groups}
            curSortValue={curSortValue}
            curSort={curSort}
            fixedGap={fixedGap}
          />
        </div>
        <div style={{ height: rowVirtualizer.getTotalSize(), position: 'relative' }}>
          <VirtualRows
            virtualItems={rowVirtualizer.getVirtualItems()}
            columns={fixedColumns}
            data={pageData}
            revalidate={revalidate}
            onSelectCell={onSelectCell}
            selectedCell={selectedCell}
          />
        </div>
      </div>

      {/* Правая колона с горизонтальным скроллом */}
      <div ref={parentRef} style={{ width: scrollWidth, overflow: 'auto', position: 'relative' }}>
        <div className={styles.tableBodyInner}>
          <TableHead
            fixedCols={[]}
            scrolledCols={scrollableColumns}
            sortFn={sortFn}
            groups={groups}
            curSortValue={curSortValue}
            curSort={curSort}
            fixedGap={fixedGap}
          />
        </div>
        <div style={{ height: rowVirtualizer.getTotalSize(), position: 'relative' }}>
          <VirtualRows
            virtualItems={rowVirtualizer.getVirtualItems()}
            columns={scrollableColumns}
            data={pageData}
            revalidate={revalidate}
            width={tableWidth + 23}
            onSelectCell={onSelectCell}
            selectedCell={selectedCell}
          />
        </div>
      </div>
    </div>
  );
};

export default TableBody;

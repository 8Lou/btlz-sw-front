import { initialLoadItems } from '@/app/unit/components/tableHooks';
import styles from '@/components/baseTable/components/baseTable.styles.module.scss';
import { Group } from '@/components/baseTable/components/groups';
import TableCell from '@/components/baseTable/components/TableCell';
import TableHead from '@/components/baseTable/components/TableHead';
import { Column, Row } from '@/components/baseTable/types';
import useClickOutside from '@/hooks/useClickOutside';
import { useVirtualizer, type VirtualItem } from '@tanstack/react-virtual';
import React, { JSX, useCallback, useEffect, useMemo, useRef, useState } from 'react';

type PropsType<TRow extends Row> = {
  width: number;
  pageData?: TRow[];
  scrollableColumns: Column<TRow>[];
  fixedColumns: Column<TRow>[];
  revalidate?: () => void;
  tableWpDimensions: { width: number; height: number };
  groups: Group<TRow>[];
  sortFn: (val: string) => void;
  curSortValue: string;
  curSort: boolean;
  enrichPageData: (value: number) => void;
  onOptimisticUpdate?: (rowIndex: number, field: string, value: string | number) => void;
};

const ROW_HEIGHT = 60;

interface VirtualRowsProps<TRow extends Row> {
  virtualItems: VirtualItem[];
  data: TRow[];
  columns: Column<TRow>[];
  onSelectCell: (rowIndex: number, col: Column<TRow>) => void;
  selectedCell: string;
  revalidate?: () => void;
  width?: number;
  onOptimisticUpdate?: (rowIndex: number, field: string, value: string | number) => void;
}


const VirtualRows = React.memo(function VirtualRows<TRow extends Row>({
  virtualItems,
  data,
  columns,
  revalidate,
  width,
  onSelectCell,
  selectedCell,
  onOptimisticUpdate,
}: VirtualRowsProps<TRow>) {
  return (
    <>
      {virtualItems.map((virtualRow) => {
        const row = data[virtualRow.index];
        if (!row) return null;
        return (
          <div
            className={styles.tableRow}
            key={virtualRow.key}
            data-row-index={virtualRow.index}
            style={{
              width: width ?? '100%',
              height: virtualRow.size,
              transform: `translateY(${virtualRow.start}px)`,
            }}
          >
            {columns.map((col, idx) => (
              <TableCell
                key={`${col.id}-${virtualRow.index}-${idx}`}
                row={row}
                col={col}
                revalidate={revalidate}
                rowIndex={virtualRow.index}
                onSelectCell={onSelectCell}
                selectedCell={selectedCell}
                onOptimisticUpdate={onOptimisticUpdate}
              />
            ))}
          </div>
        );
      })}
    </>
  );
}) as <TRow extends Row>(props: VirtualRowsProps<TRow>) => JSX.Element;

const TableBody = <TRow extends Row>({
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
  onOptimisticUpdate,
}: PropsType<TRow>) => {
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
  const [selectedCell, setSelectedCell] = useState<string>('');
  const pageDataLengthRef = useRef<number>(0);
  const isSyncing = useRef(false);

  const wrapperRef = useRef<HTMLDivElement>(null);
  useClickOutside(wrapperRef, () => setSelectedCell(''));

  useEffect(() => {
    pageDataLengthRef.current = pageData?.length || 0;
  }, [pageData]);

  const parentRef = useRef<HTMLDivElement>(null);
  const fixedRef = useRef<HTMLDivElement>(null);
  const fixedScrollRef = useRef<HTMLDivElement>(null);
  const scrollableScrollRef = useRef<HTMLDivElement>(null);
  const scrollRefs = useRef<(HTMLDivElement | null)[]>([]);
  const loadCheckTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const rowVirtualizer = useVirtualizer({
    count: pageData.length,
    getScrollElement: () => scrollableScrollRef.current || parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 30,
  });

  const syncScroll = useCallback(
    (sourceIndex: number) => (e: Event) => {
      if (isSyncing.current) return;

      const element = e.currentTarget as HTMLDivElement;
      const scrollTop = element.scrollTop;

      isSyncing.current = true;
      scrollRefs.current.forEach((ref, index) => {
        if (ref && index !== sourceIndex && Math.abs(ref.scrollTop - scrollTop) > 0.5) {
          ref.scrollTop = scrollTop;
        }
      });
      isSyncing.current = false;

      if (loadCheckTimeout.current) clearTimeout(loadCheckTimeout.current);
      loadCheckTimeout.current = setTimeout(() => {
        const visibleHeight = element.clientHeight;
        const totalHeight = rowVirtualizer.getTotalSize();
        const scrollBottom = scrollTop + visibleHeight;
        const distanceToBottom = totalHeight - scrollBottom;
        const LOAD_THRESHOLD_PX = 200;
        const isNearBottom =
          scrollBottom >= totalHeight - LOAD_THRESHOLD_PX || distanceToBottom <= LOAD_THRESHOLD_PX;

        if (
          pageDataLengthRef.current &&
          pageDataLengthRef.current >= initialLoadItems &&
          isNearBottom
        ) {
          const bottomIndex = Math.floor((scrollTop + visibleHeight) / ROW_HEIGHT) - 1;
          if (bottomIndex !== lastLoadedIdx && bottomIndex >= 0) {
            enrichPageData(bottomIndex);
            setLastLoadedIdx(bottomIndex);
          }
        }
      }, 16);
    },
    [rowVirtualizer, lastLoadedIdx, enrichPageData],
  );

  useEffect(() => {
    const fixedScrollElement = fixedScrollRef.current;
    const parentScrollElement = parentRef.current;

    if (!fixedScrollElement || !parentScrollElement) return;

    scrollRefs.current[0] = fixedScrollElement;
    scrollRefs.current[1] = parentScrollElement;

    const onFixedScroll = syncScroll(0);
    const onScrollableScroll = syncScroll(1);

    fixedScrollElement.addEventListener('scroll', onFixedScroll, { passive: true });
    parentScrollElement.addEventListener('scroll', onScrollableScroll, { passive: true });

    return () => {
      fixedScrollElement.removeEventListener('scroll', onFixedScroll);
      parentScrollElement.removeEventListener('scroll', onScrollableScroll);
      if (loadCheckTimeout.current) clearTimeout(loadCheckTimeout.current);
    };
  }, [syncScroll]);

  const onSelectCell = useCallback((rowIndex: number, col: Column<TRow>) => {
    setSelectedCell(`${rowIndex}-${col.id}`);
  }, []);

  const virtualItems = rowVirtualizer.getVirtualItems();
  const totalSize = rowVirtualizer.getTotalSize();

  return (
    <div
      ref={wrapperRef}
      className={styles.tableBody}
      style={{ width, height: tableWpDimensions.height - 50 }}
    >
      <div
        ref={fixedRef}
        className={`${styles.fixedColsWp} ${styles.bodyFixedCols}`}
        style={{
          width: fixedGap,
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
        <div
          ref={fixedScrollRef}
          className={`${styles.tableBodyScrolls} ${styles.tableBodyScrollsHidden}`}
          style={{ height: totalSize, overflowY: 'auto' }}
        >
          <VirtualRows
            virtualItems={virtualItems}
            columns={fixedColumns}
            data={pageData}
            revalidate={revalidate}
            onSelectCell={onSelectCell}
            selectedCell={selectedCell}
            onOptimisticUpdate={onOptimisticUpdate}
          />
        </div>
      </div>

      <div
        ref={parentRef}
        className={styles.tableBodyHorizontalScrolls}
        style={{ width: scrollWidth }}
      >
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
        <div
          ref={scrollableScrollRef}
          className={styles.tableBodyScrolls}
          style={{ height: totalSize }}
        >
          <VirtualRows<TRow>
            virtualItems={virtualItems}
            columns={scrollableColumns}
            data={pageData}
            revalidate={revalidate}
            width={tableWidth + 23}
            onSelectCell={onSelectCell}
            selectedCell={selectedCell}
            onOptimisticUpdate={onOptimisticUpdate}
          />
        </div>
      </div>
    </div>
  );
};

export default TableBody;

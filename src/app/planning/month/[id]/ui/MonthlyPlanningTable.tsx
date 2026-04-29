import clsx from 'clsx';
import { TanstackTable } from '@/shared/ui/table';
import type { TableConfig } from '@/shared/ui/table/config';
import { Table } from '@tanstack/react-table';
import { RefObject, useCallback, useEffect, useMemo } from 'react';
import { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';
import {
  buildTSV,
  getCellElement,
  normalizeRangeForCopy,
  useCellSelectionStore,
  CellSelectionStoreBridge,
} from '@/app/planning/month/[id]/store/cellSelectionStore';
import { useCellKeyboardNavigation } from '@/shared/hooks/useCellKeyboardNavigation';
import { SelectableTableCell } from './SelectableTableCell';

const LOAD_MORE_THRESHOLD_PX = 600;

const baseConfig: TableConfig = {
  enableLeftShadow: true,
  headerDropShadowPinnedColumnOnly: true,
  headerHeight: 90,
  headerGridRows: 'auto',
  enableVirtualization: false,
  enableColumnVirtualization: false,
  enableSectionBarRowSpan: true,
  lastDataRowBorder: true,
  trailingEmptySpacePx: 995,
};

export default function MonthlyPlanningTable({
  table,
  className,
  hasMore = false,
  isLoadingMore = false,
  onLoadMore,
  scrollContainerRef,
}: {
  table: Table<MonthlyPlanningRow>;
  className?: string;
  hasMore?: boolean;
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}) {
  useCellKeyboardNavigation({
    store: useCellSelectionStore,
    getCellElement,
    normalizeRangeForCopy,
    buildTSV,
  });

  const config = useMemo<TableConfig>(
    () => ({ ...baseConfig, hasMoreRowsBelow: hasMore }),
    [hasMore],
  );

  const wrapperCallbackRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (scrollContainerRef) {
        scrollContainerRef.current = node?.querySelector<HTMLDivElement>('[role="grid"]') ?? null;
      }
    },
    [scrollContainerRef],
  );

  useEffect(() => {
    const scrollContainer = scrollContainerRef?.current;

    if (!scrollContainer || !onLoadMore || !hasMore) {
      return;
    }

    const handleScroll = () => {
      if (isLoadingMore) {
        return;
      }

      const distanceToBottom =
        scrollContainer.scrollHeight - scrollContainer.scrollTop - scrollContainer.clientHeight;

      if (distanceToBottom > LOAD_MORE_THRESHOLD_PX) {
        return;
      }

      const rows = table.getRowModel().rows;
      if (rows.length === 0) {
        return;
      }

      onLoadMore();
    };

    handleScroll();
    scrollContainer.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      scrollContainer.removeEventListener('scroll', handleScroll);
    };
  }, [table, hasMore, isLoadingMore, onLoadMore, scrollContainerRef]);

  return (
    <CellSelectionStoreBridge table={table}>
      <div ref={wrapperCallbackRef} className={clsx('relative min-h-0', className)}>
        <TanstackTable
          config={config}
          table={table}
          className="h-full select-none"
          slots={{ TableCell: SelectableTableCell }}
        />
      </div>
    </CellSelectionStoreBridge>
  );
}

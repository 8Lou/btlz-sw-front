import { RowData, Table } from '@tanstack/react-table';
import { useVirtualizer, VirtualItem, Virtualizer } from '@tanstack/react-virtual';
import { RefObject } from 'react';
import { TableConfig } from './config';

export const useTableVirtualizer = <TRowData extends RowData>(
  table: Table<TRowData>,
  containerRef: React.RefObject<HTMLDivElement | null>,
  config: TableConfig,
) => {
  const { rows } = table?.getRowModel();

  return useVirtualizer<HTMLDivElement, Element>({
    count: rows.length,
    estimateSize: () => config.estimateRowHeight ?? 33,
    getScrollElement: () => containerRef.current,
    measureElement:
      typeof window !== 'undefined' && navigator.userAgent.indexOf('Firefox') === -1
        ? (element) => element?.getBoundingClientRect().height
        : undefined,
    overscan: config.rowOverscan ?? 5,
  });
};

export const useTableColumnVirtualization = <TRowData extends RowData>(
  table: Table<TRowData>,
  containerRef: RefObject<HTMLDivElement | null>,
  config: TableConfig,
) => {
  const visibleColumns = table.getVisibleLeafColumns();

  const enabled = config.enableColumnVirtualization !== false;

  const pinnedLeftColumns = visibleColumns.filter((col) => col.getIsPinned() === 'left');
  const pinnedRightColumns = visibleColumns.filter((col) => col.getIsPinned() === 'right');
  const unpinnedColumns = visibleColumns.filter((col) => !col.getIsPinned());
  const unpinnedStartIndex = pinnedLeftColumns.length;

  const columnVirtualizer = useVirtualizer({
    count: enabled ? unpinnedColumns.length : 0,
    estimateSize: (index) => unpinnedColumns[index].getSize(),
    getScrollElement: () => (enabled ? containerRef.current : null),
    horizontal: true,
    overscan: config.columnOverscan ?? 5,
  });

  const virtualItems = columnVirtualizer.getVirtualItems();

  return {
    unpinnedStartIndex,
    virtualColumns: enabled ? virtualItems : null,
    pinnedLeftColumns,
    pinnedRightColumns,
    unpinnedColumnsCount: unpinnedColumns.length,
    virtualColumnPadding: enabled
      ? getColumnVirtualPadding(columnVirtualizer, virtualItems)
      : { left: 0, right: 0 },
  };
};

const getColumnVirtualPadding = (
  columnVirtualizer: Virtualizer<HTMLDivElement, Element>,
  virtualColumns: VirtualItem[],
): { left: number; right: number } => {
  if (!virtualColumns.length) return { left: 0, right: 0 };
  return {
    left: virtualColumns[0].start,
    right: columnVirtualizer.getTotalSize() - virtualColumns[virtualColumns.length - 1].end,
  };
};

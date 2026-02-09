import { RowData, Table } from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import { TableConfig } from './config';

export const useTableVirtualizer = <TRowData extends RowData>(
  table: Table<TRowData>,
  containerRef: React.RefObject<HTMLDivElement | null>,
  config: TableConfig,
) => {
  const { rows } = table?.getRowModel();

  return useVirtualizer<HTMLDivElement, HTMLTableRowElement>({
    count: rows.length,
    estimateSize: () => config.estimateRowHeight ?? 33,
    getScrollElement: () => containerRef.current,
    measureElement:
      typeof window !== 'undefined' && navigator.userAgent.indexOf('Firefox') === -1
        ? (element) => element?.getBoundingClientRect().height
        : undefined,
    overscan: config.overscan ?? 5,
  });
};

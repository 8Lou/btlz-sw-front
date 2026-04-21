import type { Cell, Row, RowData, RowPinningPosition, Table } from '@tanstack/react-table';
import type { VirtualItem, Virtualizer } from '@tanstack/react-virtual';
import type { ComponentType, CSSProperties, HTMLProps, ReactNode, RefObject } from 'react';
import type { TableConfig } from './config';
import type { ExpandedRowPluginProps } from './plugins/ExpandedTableRow.types';
import type { TableCellProps } from './StyledTable';
import type { useTableColumnVirtualization } from './virtualization';

export interface TableBodyRowProps<TRowData extends RowData>
  extends ExpandedRowPluginProps<TRowData> {
  row: Row<TRowData>;
  displayRowIndex: number;
  table: Table<TRowData>;
  virtualRow?: VirtualItem;
  rowVirtualizer?: Virtualizer<HTMLDivElement, Element>;
  isSelected: boolean;
  columnVirtualization: ReturnType<typeof useTableColumnVirtualization<TRowData>>;
  slots?: {
    TableCell?: ComponentType<TableCellProps>;
    RowWrapper?: ComponentType<TableBodyRowWrapperProps<TRowData>>;
  };
  isHighlighted?: boolean;
  config?: TableConfig;
  pinnedPosition?: RowPinningPosition;
  renderPinnedRow?: (props: PinnedRowRenderProps<TRowData>) => ReactNode;
  tableContainerRef: RefObject<HTMLDivElement | null>;
}

export interface TableBodyRowWrapperProps<TRowData extends RowData> {
  row: Row<TRowData>;
  isSelected?: boolean;
  virtualRow?: VirtualItem;
  rowVirtualizer?: Virtualizer<HTMLDivElement, Element>;
  children: ReactNode;
  rowProps: HTMLProps<HTMLTableRowElement> & { 'data-index': number };
}

export type TableCellDescriptor<TRowData extends RowData> = {
  cell: Cell<TRowData, unknown>;
  row: Row<TRowData>;
  index: number;
  key: string;
  width?: number;
  isSeparator?: boolean;
  isEditable?: boolean;
  className?: string;
  style: CSSProperties;
  child?: ReactNode;
};

export interface PinnedRowRenderProps<TRowData extends RowData> {
  row: Row<TRowData>;
  table: Table<TRowData>;
  pinnedPosition: 'top' | 'bottom';
  TableCellComponent: ComponentType<TableCellProps>;
  pinnedLeftCells: TableCellDescriptor<TRowData>[];
  unpinnedCells: TableCellDescriptor<TRowData>[];
  pinnedRightCells: TableCellDescriptor<TRowData>[];
  virtualColumnPadding: ReturnType<
    typeof useTableColumnVirtualization<TRowData>
  >['virtualColumnPadding'];
  renderCells: (descriptors: TableCellDescriptor<TRowData>[]) => ReactNode;
  renderDefaultCells: () => ReactNode;
}

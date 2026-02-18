import { Row, RowData, Table, flexRender } from '@tanstack/react-table';
import { VirtualItem, Virtualizer } from '@tanstack/react-virtual';
import clsx from 'clsx';
import { CSSProperties } from 'react';
import { TableConfig } from './config';
import { getPinningClassesAndStyles } from './pinning';
import { RowSelectionOverlay } from './rowSelectionOverlay';
import { TableCell, TableCellProps } from './StyledTable';

export interface TableBodyRowProps<TRowData extends RowData> {
  row: Row<TRowData>;
  table: Table<TRowData>;
  virtualRow?: VirtualItem;
  rowVirtualizer?: Virtualizer<HTMLDivElement, HTMLTableRowElement>;
  isSelected: boolean;
  slots?: {
    TableCell?: React.ComponentType<TableCellProps>;
    RowWrapper?: React.ComponentType<TableBodyRowWrapperProps<TRowData>>;
  };
  isHighlighted?: boolean;
  config?: TableConfig;
}

export interface TableBodyRowWrapperProps<TRowData extends RowData> {
  row: Row<TRowData>;
  isSelected?: boolean;
  virtualRow?: VirtualItem;
  rowVirtualizer?: Virtualizer<HTMLDivElement, HTMLTableRowElement>;
  children: React.ReactNode;
  rowProps: React.HTMLProps<HTMLTableRowElement>;
}

const DefaultRowWrapper = <TRowData extends RowData>({
  row,
  isSelected,
  children,
  rowProps,
}: TableBodyRowWrapperProps<TRowData>) => (
  <tr {...rowProps}>
    {isSelected && <RowSelectionOverlay rowIndex={row.index} />}
    {children}
  </tr>
);

const TableBodyRow = <TRowData extends RowData>({
  row,
  virtualRow,
  rowVirtualizer,
  isSelected,
  isHighlighted = false,
  slots,
  config,
}: TableBodyRowProps<TRowData>) => {
  let isFirstUnpinnedSeen = false;

  const TableCellComp = slots?.TableCell ?? TableCell;
  const RowWrapperComp = slots?.RowWrapper ?? DefaultRowWrapper;

  const cells = row.getVisibleCells().map((cell, index) => {
    const tdClassName = cell.column.columnDef.meta?.tdClassName;
    const tdStyles = cell.column.columnDef.meta?.tdStyles;
    const cellClassName =
      typeof tdClassName === 'string'
        ? tdClassName
        : (tdClassName?.(cell.row.original) ?? undefined);

    const { className: pinningClass, style: pinningStyle } = getPinningClassesAndStyles(
      cell.column,
    );

    const isUnpinned = cell.column.getIsPinned() !== 'left';
    const isFirstUnpinned = config?.enableLeftShadow && isUnpinned && !isFirstUnpinnedSeen;
    if (isUnpinned) {
      isFirstUnpinnedSeen = true;
    }

    return (
      <TableCellComp
        key={cell.id}
        width={cell.column.getSize()}
        isSeparator={cell.column.columnDef.meta?.isSeparator}
        rowIndex={row.index}
        colIndex={index}
        className={clsx(
          'flex',
          cellClassName,
          pinningClass,
          index > 0 && 'border-l',
          isFirstUnpinned && 'first-unpinned-cell-shadow',
        )}
        style={{
          ...tdStyles?.(cell.row.original),
          ...pinningStyle,
        }}
        role="cell"
        aria-colindex={cell.column.getIndex() + 1}
      >
        {flexRender(cell.column.columnDef.cell, cell.getContext())}
      </TableCellComp>
    );
  });

  const rowClasses = clsx(
    'flex absolute w-full relative',
    isSelected && 'selected-row',
    isHighlighted && 'highlighted-row',
  );

  const rowStyle: CSSProperties = virtualRow
    ? { transform: `translateY(${virtualRow.start}px)` }
    : {};

  const refCallback = rowVirtualizer
    ? (node: HTMLTableRowElement | null) => rowVirtualizer.measureElement(node)
    : undefined;

  return (
    <RowWrapperComp
      row={row}
      isSelected={isSelected}
      virtualRow={virtualRow}
      rowVirtualizer={rowVirtualizer}
      rowProps={{
        ref: refCallback,
        className: rowClasses,
        style: rowStyle,
        role: 'row',
        'aria-selected': isSelected,
        'aria-rowindex': row.index + 1,
      }}
    >
      {cells}
    </RowWrapperComp>
  );
};

export default TableBodyRow;

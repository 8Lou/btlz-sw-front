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
}: TableBodyRowWrapperProps<TRowData>) => {
  return (
    <tr {...rowProps}>
      {isSelected && <RowSelectionOverlay rowIndex={row.index} />}
      {children}
    </tr>
  );
};

const TableBodyRow = <TRowData extends RowData>({
  row,
  virtualRow,
  rowVirtualizer,
  isSelected,
  slots,
  isHighlighted = false,
  config,
}: TableBodyRowProps<TRowData>) => {
  const TableCellComp = slots?.TableCell ?? TableCell;
  const RowWrapperComp = slots?.RowWrapper ?? DefaultRowWrapper;
  let isFirstUnpinnedSeen = false;
  const rowClasses = clsx(
    'flex absolute w-full relative',
    isSelected && 'selected-row',
    isHighlighted && 'highlighted-row',
  );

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

    return (
      <TableCellComp
        key={cell.id}
        width={cell.column.getSize()}
        isSeparator={cell.column.columnDef.meta?.isSeparator}
        className={clsx('flex', cellClassName, pinningClass, index > 0 && 'border-l')}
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

  const rowStyle: CSSProperties = virtualRow
    ? { transform: `translateY(${virtualRow.start}px)` }
    : {};

  const refCallback = rowVirtualizer
    ? (node: HTMLTableRowElement | null) => rowVirtualizer.measureElement(node)
    : undefined;

  return (
    // TODO: Вынести отдельный компонент
    // <RowWrapperComp
    //   row={row}
    //   isSelected={isSelected}
    //   virtualRow={virtualRow}
    //   rowVirtualizer={rowVirtualizer}
    //   rowProps={{
    //     ref: refCallback,
    //     className: rowClasses,
    //     style: rowStyle,
    //     role: 'row',
    //     'aria-selected': isSelected,
    //     'aria-rowindex': row.index + 1,
    //   }}
    // >
    //   {cells}
    // </RowWrapperComp>
    <tr
      ref={refCallback}
      data-index={virtualRow?.index ?? row.index}
      className={rowClasses}
      style={rowStyle}
      role="row"
      aria-selected={isSelected}
      aria-rowindex={row.index + 1}
      data-highlighted={isHighlighted}
    >
      {isSelected && <RowSelectionOverlay rowIndex={row.index} />}
      {row.getVisibleCells().map((cell, index) => {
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
        const isFirstUnpinned =
          config?.enableLeftShadow && isUnpinned && !isFirstUnpinnedSeen;
        if (isUnpinned) {
          isFirstUnpinnedSeen = true;
        }

        return (
          <TableCell
            key={cell.id}
            width={cell.column.getSize()}
            isSeparator={cell.column.columnDef.meta?.isSeparator}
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
          </TableCell>
        );
      })}
    </tr>
  );
};

export default TableBodyRow;

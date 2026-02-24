'use client';

import React from 'react';
import type { Row } from '@tanstack/react-table';
import { TableCell, TableCellProps } from '@/shared/ui/table/StyledTable';
import { useCellSelection } from '../context/CellSelectionContext';
import { useTableData } from '../context/TableDataContext';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';
import clsx from 'clsx';

const GRID_BORDER_WIDTH = 1;

export function SelectableTableCell(props: TableCellProps) {
  const { rowIndex, colIndex, className, children, ...rest } = props;
  const selection = useCellSelection();
  const { editingCell } = useTableData();

  if (selection == null || rowIndex == null || colIndex == null) {
    return <TableCell {...props} />;
  }

  const { table } = selection;
  const rows = table.getRowModel().rows;
  const row = rows[rowIndex] as Row<MonthlyPlanningRow> | undefined;
  const cell = row?.getVisibleCells()[colIndex];
  const disableSelection = cell?.column.columnDef.meta?.disableCellSelection === true;

  if (disableSelection) {
    return <TableCell {...props} />;
  }

  const { isCellSelected, getSelectionEdges, startSelection, extendSelection, isPointerDown } =
    selection;
  const selected = isCellSelected(rowIndex, colIndex);
  const edges = getSelectionEdges(rowIndex, colIndex);

  const isThisCellEditing =
    editingCell != null &&
    (() => {
      const rows = table.getRowModel().rows;
      const row = rows[rowIndex] as Row<MonthlyPlanningRow> | undefined;
      if (!row) return false;
      const cells = row.getVisibleCells();
      const cell = cells[colIndex];
      if (!cell) return false;
      const meta = cell.column.columnDef.meta;
      const fieldName = (meta?.fieldName ?? cell.column.id) as keyof MonthlyPlanningRow;
      return editingCell.nmId === row.original.nm_id && editingCell.fieldName === fieldName;
    })();

  const showSelectionOverlay = selected && !isThisCellEditing;

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0) {
      startSelection(rowIndex, colIndex);
    }
  };

  const handleMouseEnter = () => {
    if (isPointerDown) {
      extendSelection(rowIndex, colIndex);
    }
  };

  const overlayBorderStyle: React.CSSProperties | undefined =
    showSelectionOverlay && edges
      ? {
          borderTop: edges.top ? `${GRID_BORDER_WIDTH}px solid var(--color-cell-selection-border)` : 'none',
          borderBottom: `${GRID_BORDER_WIDTH}px solid var(--color-cell-selection-border)`,
          borderLeft: edges.left ? `${GRID_BORDER_WIDTH}px solid var(--color-cell-selection-border)` : 'none',
          borderRight: `${GRID_BORDER_WIDTH}px solid var(--color-cell-selection-border)`,
        }
      : undefined;

  const cellStyle: React.CSSProperties | undefined =
    showSelectionOverlay && edges
      ? {
          ...rest.style,
          borderTop: edges.top ? undefined : 'none',
          borderBottom: edges.bottom ? undefined : 'none',
          borderLeft: edges.left ? undefined : 'none',
          borderRight: edges.right ? undefined : 'none',
        }
      : rest.style;

  return (
    <TableCell
      {...rest}
      style={cellStyle}
      rowIndex={rowIndex}
      colIndex={colIndex}
      className={clsx(className, 'cursor-cell')}
      onMouseDown={handleMouseDown}
      onMouseEnter={handleMouseEnter}
    >
      {showSelectionOverlay ? (
        <>
          <div
            aria-hidden
            className="absolute inset-0 bg-primary-100 pointer-events-none"
            style={{
              zIndex: 0,
              ...overlayBorderStyle,
            }}
          />
          <div className="relative z-[1] flex h-full w-full items-center justify-center [&>*]:!bg-transparent">
            {children}
          </div>
        </>
      ) : (
        children
      )}
    </TableCell>
  );
}

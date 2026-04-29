'use client';

import React from 'react';
import type { Row } from '@tanstack/react-table';
import { useShallow } from 'zustand/react/shallow';
import { useStore } from 'zustand';
import { TableCell, TableCellProps } from '@/shared/ui/table/StyledTable';
import {
  useCellSelectionStore,
  getCellSelectionVisualFlat,
  registerCellElement,
} from '@/app/planning/month/[id]/store/cellSelectionStore';
import { useTableData } from '@/app/planning/month/[id]/context/TableDataContext';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';
import clsx from 'clsx';

const GRID_BORDER_WIDTH = 1;

const EMPTY_VISUAL_FLAT = {
  selected: false,
  edgeTop: false,
  edgeBottom: false,
  edgeLeft: false,
  edgeRight: false,
} as const;

const SKIP_SELECTION_SELECTOR = [
  'button',
  'select',
  'input',
  'textarea',
  'a[href]',
  '[role="combobox"]',
  '[role="listbox"]',
  '[role="menu"]',
  '[role="menuitem"]',
  '[role="menuitemcheckbox"]',
  '[role="option"]',
  '[data-skip-table-cell-selection]',
].join(',');

function pointerTargetSkipsTableCellSelection(target: EventTarget | null): boolean {
  if (!target || !(target instanceof Element)) return false;
  return Boolean(target.closest(SKIP_SELECTION_SELECTOR));
}

export function SelectableTableCell(props: TableCellProps) {
  const { rowIndex, colIndex, className, children, ...rest } = props;
  const handleCellRef = React.useCallback(
    (element: HTMLTableCellElement | null) => {
      if (rowIndex == null || colIndex == null) return;
      registerCellElement(rowIndex, colIndex, element);
    },
    [rowIndex, colIndex],
  );
  const cellDataAttrs =
    rowIndex != null && colIndex != null
      ? {
          'data-cell-row': rowIndex,
          'data-cell-col': colIndex,
        }
      : {};
  const table = useCellSelectionStore((s) => s.table);
  const startSelection = useCellSelectionStore((s) => s.startSelection);
  const extendSelection = useCellSelectionStore((s) => s.extendSelection);
  const selectCell = useCellSelectionStore((s) => s.selectCell);
  const flat = useCellSelectionStore(
    useShallow((s) =>
      rowIndex != null && colIndex != null
        ? getCellSelectionVisualFlat(s, rowIndex, colIndex)
        : EMPTY_VISUAL_FLAT,
    ),
  );
  const { editableCellStore } = useTableData();

  // Резолвим cell.id для текущей позиции синхронно (до useStore), чтобы подписаться
  // на per-cell булевую проверку: только две ячейки увидят смену значения селектора.
  const resolvedCellId =
    table != null && rowIndex != null && colIndex != null
      ? ((
          table.getRowModel().rows[rowIndex] as Row<MonthlyPlanningRow> | undefined
        )?.getVisibleCells()[colIndex]?.id ?? null)
      : null;

  const isThisCellEditing = useStore(
    editableCellStore,
    (s) => resolvedCellId != null && s.editingCell?.id === resolvedCellId,
  );

  if (table == null || rowIndex == null || colIndex == null) {
    return (
      <TableCell
        {...props}
        cellRef={handleCellRef}
        {...cellDataAttrs}
        className={clsx(props.className, 'cursor-pointer')}
      />
    );
  }

  const rows = table.getRowModel().rows;
  const row = rows[rowIndex] as Row<MonthlyPlanningRow> | undefined;
  const cell = row?.getVisibleCells()[colIndex];
  const columnMeta = cell?.column.columnDef.meta;
  const disableSelection = columnMeta?.disableCellSelection === true;
  const disableMouseCellSelection = columnMeta?.disableMouseCellSelection === true;
  const isSectionBarColumn = columnMeta?.isSectionBar === true;

  const { selected, edgeTop, edgeBottom, edgeLeft, edgeRight } = flat;
  const edges = selected
    ? { top: edgeTop, bottom: edgeBottom, left: edgeLeft, right: edgeRight }
    : null;

  const showSelectionOverlay = selected && !isThisCellEditing && !isSectionBarColumn;

  const handleMouseDown = (e: React.MouseEvent) => {
    if (disableMouseCellSelection) return;
    if (pointerTargetSkipsTableCellSelection(e.target)) return;
    if (disableSelection) return;
    if (e.button === 0) {
      startSelection(rowIndex, colIndex);
    }
  };

  const handleCellClick = (e: React.MouseEvent) => {
    if (disableMouseCellSelection) return;
    if (pointerTargetSkipsTableCellSelection(e.target)) return;
    if (!disableSelection) return;
    selectCell(rowIndex, colIndex);
  };

  const handleMouseEnter = () => {
    if (disableMouseCellSelection) return;
    if (disableSelection) return;
    if (useCellSelectionStore.getState().isPointerDown) {
      extendSelection(rowIndex, colIndex);
    }
  };

  const overlayBorderStyle: React.CSSProperties | undefined =
    showSelectionOverlay && edges
      ? {
          borderTop: edges.top
            ? `${GRID_BORDER_WIDTH}px solid var(--color-cell-selection-border)`
            : 'none',
          borderBottom: `${GRID_BORDER_WIDTH}px solid var(--color-cell-selection-border)`,
          borderLeft: edges.left
            ? `${GRID_BORDER_WIDTH}px solid var(--color-cell-selection-border)`
            : 'none',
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
      {...cellDataAttrs}
      cellRef={handleCellRef}
      style={cellStyle}
      rowIndex={rowIndex}
      colIndex={colIndex}
      className={clsx(className, 'cursor-pointer', showSelectionOverlay && '!bg-transparent')}
      onMouseDown={handleMouseDown}
      onClick={handleCellClick}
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

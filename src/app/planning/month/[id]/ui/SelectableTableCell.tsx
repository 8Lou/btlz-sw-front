'use client';

import React from 'react';
import type { Row } from '@tanstack/react-table';
import { useShallow } from 'zustand/react/shallow';
import { useStore } from 'zustand';
import { TableCell, TableCellProps } from '@/shared/ui/table/StyledTable';
import {
  useCellSelectionStore,
  getCellSelectionVisualFlat,
  getCopyMarqueeVisualFlat,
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

export const SelectableTableCell = (props: TableCellProps) => {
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
  const beginPointerSelection = useCellSelectionStore((s) => s.beginPointerSelection);
  const extendSelection = useCellSelectionStore((s) => s.extendSelection);
  const shiftExtendSelection = useCellSelectionStore((s) => s.shiftExtendSelection);
  const selectCell = useCellSelectionStore((s) => s.selectCell);
  const consumeMouseDownContext = useCellSelectionStore((s) => s.consumeMouseDownContext);
  const flat = useCellSelectionStore(
    useShallow((s) =>
      rowIndex != null && colIndex != null
        ? getCellSelectionVisualFlat(s, rowIndex, colIndex)
        : EMPTY_VISUAL_FLAT,
    ),
  );
  const marquee = useCellSelectionStore(
    useShallow((s) =>
      rowIndex != null && colIndex != null
        ? getCopyMarqueeVisualFlat(s, rowIndex, colIndex)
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
  // Одиночная ячейка — все 4 границы принадлежат ей. Для одиночного выделения
  // показываем только окантовку без фиолетового фона.
  const isSingleCellSelection = edgeTop && edgeBottom && edgeLeft && edgeRight;

  const handleMouseDown = (e: React.MouseEvent) => {
    if (disableMouseCellSelection) return;

    if (pointerTargetSkipsTableCellSelection(e.target)) return;

    if (disableSelection) return;

    if (e.button !== 0) return;

    if (e.shiftKey) {
      // Shift+Click: расширяем существующее выделение от якоря до текущей ячейки.
      e.preventDefault();
      shiftExtendSelection(rowIndex, colIndex);

      return;
    }

    beginPointerSelection(rowIndex, colIndex);
  };

  /**
   * Click — capture-phase: гасим клик пользователя на редактируемой ячейке, если это
   * первый клик / drag, чтобы не активировался встроенный onClick редактора.
   * Программные клики (Tab/Enter через .click()) сюда тоже попадают, но у них нет
   * предшествующего mousedown, поэтому mouseDownContext равен null — пропускаем.
   */
  const handleCellClickCapture = (e: React.MouseEvent) => {
    if (disableMouseCellSelection) return;

    if (pointerTargetSkipsTableCellSelection(e.target)) return;

    // Колонки с disableCellSelection: только single-cell select по клику; редактора нет.
    if (disableSelection) {
      selectCell(rowIndex, colIndex);

      return;
    }

    const ctx = consumeMouseDownContext();

    if (!ctx) return; // программный click — пропускаем без вмешательства

    if (ctx.row !== rowIndex || ctx.col !== colIndex) return;

    // Drag или первый клик по невыделенной ячейке — гасим, чтобы редактор не открылся.
    if (ctx.dragOccurred || !ctx.wasAlreadySingleSelected) {
      e.stopPropagation();
    }
    // Второй клик по уже выделенной ячейке — propagation не гасим, дочерний onClick
    // в EditableCell сам откроет редактор.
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

  const showMarqueeOverlay = marquee.selected && !isSectionBarColumn;
  // 2px dashed более тёмным фиолетом — явно видно, даже когда marquee совпадает с
  // активным выделением (сплошная фиолетовая рамка selection). 1px dashed визуально
  // сливался бы со сплошной 1px рамкой того же цвета.
  const MARQUEE_BORDER = '2px dashed var(--color-primary-600)';
  const marqueeBorderStyle: React.CSSProperties | undefined = showMarqueeOverlay
    ? {
        borderTop: marquee.edgeTop ? MARQUEE_BORDER : undefined,
        borderBottom: marquee.edgeBottom ? MARQUEE_BORDER : undefined,
        borderLeft: marquee.edgeLeft ? MARQUEE_BORDER : undefined,
        borderRight: marquee.edgeRight ? MARQUEE_BORDER : undefined,
      }
    : undefined;

  return (
    <TableCell
      {...rest}
      {...cellDataAttrs}
      cellRef={handleCellRef}
      style={cellStyle}
      rowIndex={rowIndex}
      colIndex={colIndex}
      className={clsx(
        className,
        'cursor-pointer',
        showSelectionOverlay && !isSingleCellSelection && '!bg-transparent',
      )}
      onMouseDown={handleMouseDown}
      onClickCapture={handleCellClickCapture}
      onMouseEnter={handleMouseEnter}
    >
      {showSelectionOverlay ? (
        <>
          {!isSingleCellSelection && (
            <div
              aria-hidden
              className="absolute inset-0 pointer-events-none bg-primary-100"
              style={{ zIndex: 0 }}
            />
          )}
          {showMarqueeOverlay && (
            <div
              aria-hidden
              className="absolute inset-0 pointer-events-none"
              style={{ zIndex: 5, ...marqueeBorderStyle }}
            />
          )}
          <div
            className={clsx(
              'relative z-[1] flex h-full w-full items-center justify-center',
              !isSingleCellSelection && '[&>*]:!bg-transparent',
            )}
          >
            {children}
          </div>
          {/* Окантовка поверх контента — border-only выделение видно даже над непрозрачными ячейками */}
          <div
            aria-hidden
            className="absolute inset-0 pointer-events-none"
            style={{ zIndex: 2, ...overlayBorderStyle }}
          />
        </>
      ) : showMarqueeOverlay ? (
        <>
          <div
            aria-hidden
            className="absolute inset-0 pointer-events-none"
            style={{ zIndex: 5, ...marqueeBorderStyle }}
          />
          {children}
        </>
      ) : (
        children
      )}
    </TableCell>
  );
}

'use client';

import React, { useEffect } from 'react';
import type { Table } from '@tanstack/react-table';
import type { RowData } from '@tanstack/react-table';
import type { CellCoord } from '@/shared/lib/cellTableNavigation';
import { create } from 'zustand';
import { formatDigitForCopyBuffer } from '@/utils/format';

function escapeTSVField(value: string): string {
  const needsQuotes = /[\t\r\n"]/.test(value);
  if (!needsQuotes) return value;
  return `"${value.replace(/"/g, '""')}"`;
}

export function buildTSV<TRow extends RowData>(
  table: Table<TRow>,
  range: CellSelectionRange,
): string {
  const rows = table.getRowModel().rows;
  const { startRow, endRow, startCol, endCol } = range;
  const lines: string[] = [];
  for (let r = startRow; r <= endRow; r++) {
    const row = rows[r];
    if (!row) continue;
    const cells = row.getVisibleCells();
    const values: string[] = [];
    for (let c = startCol; c <= endCol; c++) {
      const cell = cells[c];
      const raw = cell != null ? cell.getValue() : null;
      const meta = cell?.column.columnDef.meta;
      const text =
        meta?.getExportValue && cell ? meta.getExportValue(cell) : raw != null ? String(raw) : '';
      const formattedText = formatDigitForCopyBuffer(text);

      values.push(escapeTSVField(formattedText));
    }
    lines.push(values.join('\t'));
  }
  return lines.join('\r\n');
}

export type CellSelectionRange = {
  startRow: number;
  startCol: number;
  endRow: number;
  endCol: number;
};

export type SelectionEdges = {
  top: boolean;
  bottom: boolean;
  left: boolean;
  right: boolean;
};

export type CellSelectionState = {
  selected: boolean;
  edges: SelectionEdges | null;
  isPointerDown: boolean;
};

function normalizeRange(range: CellSelectionRange): CellSelectionRange {
  return {
    startRow: Math.min(range.startRow, range.endRow),
    startCol: Math.min(range.startCol, range.endCol),
    endRow: Math.max(range.startRow, range.endRow),
    endCol: Math.max(range.startCol, range.endCol),
  };
}

function isSectionBarCell(table: Table<RowData>, rowIndex: number, colIndex: number): boolean {
  const row = table.getRowModel().rows[rowIndex];
  if (!row) return false;

  const cell = row.getVisibleCells()[colIndex];
  return cell?.column.columnDef.meta?.isSectionBar === true;
}

export function getCellSelectionState(
  state: { selection: CellSelectionRange | null; isPointerDown: boolean },
  rowIndex: number,
  colIndex: number,
): CellSelectionState {
  const n = state.selection ? normalizeRange(state.selection) : null;
  const isDown = state.isPointerDown;
  if (!n) {
    return { selected: false, edges: null, isPointerDown: isDown };
  }
  const inside =
    rowIndex >= n.startRow &&
    rowIndex <= n.endRow &&
    colIndex >= n.startCol &&
    colIndex <= n.endCol;
  return {
    selected: inside,
    edges: inside
      ? {
          top: rowIndex === n.startRow,
          bottom: rowIndex === n.endRow,
          left: colIndex === n.startCol,
          right: colIndex === n.endCol,
        }
      : null,
    isPointerDown: isDown,
  };
}

/** Только визуальное состояние ячейки (без isPointerDown). Используется в селекторе — ре-рендер только у ячеек, у которых изменилось выделение, а не у всех при нажатии/отпускании мыши. */
export type CellSelectionVisualFlat = {
  selected: boolean;
  edgeTop: boolean;
  edgeBottom: boolean;
  edgeLeft: boolean;
  edgeRight: boolean;
};

export function getCellSelectionVisualFlat(
  state: { selection: CellSelectionRange | null },
  rowIndex: number,
  colIndex: number,
): CellSelectionVisualFlat {
  const n = state.selection ? normalizeRange(state.selection) : null;
  if (!n) {
    return {
      selected: false,
      edgeTop: false,
      edgeBottom: false,
      edgeLeft: false,
      edgeRight: false,
    };
  }
  const inside =
    rowIndex >= n.startRow &&
    rowIndex <= n.endRow &&
    colIndex >= n.startCol &&
    colIndex <= n.endCol;
  return {
    selected: inside,
    edgeTop: inside && rowIndex === n.startRow,
    edgeBottom: inside && rowIndex === n.endRow,
    edgeLeft: inside && colIndex === n.startCol,
    edgeRight: inside && colIndex === n.endCol,
  };
}

const THROTTLE_MS = 32;

let extendRafId: number | null = null;
let extendPending: { rowIndex: number; colIndex: number } | null = null;
let lastExtendTime = 0;
function getCellKey(row: number, col: number): string {
  return `${row}:${col}`;
}

const cellElementRegistry = new Map<string, HTMLTableCellElement>();

export function registerCellElement(
  row: number,
  col: number,
  element: HTMLTableCellElement | null,
) {
  const key = getCellKey(row, col);
  if (element) {
    cellElementRegistry.set(key, element);
    return;
  }
  cellElementRegistry.delete(key);
}

export function getCellElement(cell: CellCoord): HTMLTableCellElement | null {
  return cellElementRegistry.get(getCellKey(cell.row, cell.col)) ?? null;
}

export function clearCellElementRegistry() {
  cellElementRegistry.clear();
}

type CellSelectionStore = {
  table: Table<RowData> | null;
  selection: CellSelectionRange | null;
  isPointerDown: boolean;
  setTable: (table: Table<RowData> | null) => void;
  startSelection: (rowIndex: number, colIndex: number) => void;
  extendSelection: (rowIndex: number, colIndex: number) => void;
  clearSelection: () => void;
  releasePointer: () => void;
  selectCell: (rowIndex: number, colIndex: number) => void;
  getSelectedSingleCell: () => CellCoord | null;
  getNextCell: (direction: 'right' | 'left' | 'down' | 'up') => CellCoord | null;
};

export const useCellSelectionStore = create<CellSelectionStore>((set, get) => ({
  table: null,
  selection: null,
  isPointerDown: false,

  setTable: (table) => set({ table }),

  startSelection: (rowIndex, colIndex) => {
    set({
      isPointerDown: true,
      selection: {
        startRow: rowIndex,
        startCol: colIndex,
        endRow: rowIndex,
        endCol: colIndex,
      },
    });
  },

  extendSelection: (rowIndex, colIndex) => {
    extendPending = { rowIndex, colIndex };
    const run = () => {
      extendRafId = null;
      const pending = extendPending;
      if (!pending) return;
      const now = Date.now();
      if (now - lastExtendTime >= THROTTLE_MS) {
        lastExtendTime = now;
        extendPending = null;
        const prev = get().selection;
        set({
          selection: prev
            ? { ...prev, endRow: pending.rowIndex, endCol: pending.colIndex }
            : {
                startRow: pending.rowIndex,
                startCol: pending.colIndex,
                endRow: pending.rowIndex,
                endCol: pending.colIndex,
              },
        });
      } else {
        extendRafId = requestAnimationFrame(run);
      }
    };
    if (extendRafId === null) {
      extendRafId = requestAnimationFrame(run);
    }
  },

  clearSelection: () => {
    extendPending = null;
    if (extendRafId !== null) {
      cancelAnimationFrame(extendRafId);
      extendRafId = null;
    }
    set({ selection: null, isPointerDown: false });
  },

  releasePointer: () => set({ isPointerDown: false }),

  selectCell: (rowIndex, colIndex) => {
    set({
      isPointerDown: false,
      selection: {
        startRow: rowIndex,
        startCol: colIndex,
        endRow: rowIndex,
        endCol: colIndex,
      },
    });
  },

  getSelectedSingleCell: () => {
    const { selection } = get();
    if (!selection) return null;
    const n = normalizeRange(selection);
    if (n.startRow === n.endRow && n.startCol === n.endCol) {
      return { row: n.startRow, col: n.startCol };
    }
    return null;
  },

  getNextCell: (direction) => {
    const { selection, table: t } = get();
    if (!selection || !t) return null;

    const n = normalizeRange(selection);
    const anchor: CellCoord = { row: n.startRow, col: n.startCol };

    const rows = t.getRowModel().rows;
    const totalRows = rows.length;
    if (totalRows === 0) return null;

    const currentRow = rows[anchor.row];
    if (!currentRow) return null;
    const currentCols = currentRow.getVisibleCells().length;
    if (currentCols === 0) return null;

    if (direction === 'right') {
      for (let nextCol = anchor.col + 1; nextCol < currentCols; nextCol++) {
        if (!isSectionBarCell(t, anchor.row, nextCol)) {
          return { row: anchor.row, col: nextCol };
        }
      }
      return null;
    }

    if (direction === 'left') {
      for (let prevCol = anchor.col - 1; prevCol >= 0; prevCol--) {
        if (!isSectionBarCell(t, anchor.row, prevCol)) {
          return { row: anchor.row, col: prevCol };
        }
      }
      return null;
    }

    if (direction === 'down') {
      const nextRow = anchor.row + 1;
      if (nextRow < totalRows) {
        const nextCols = rows[nextRow]?.getVisibleCells().length ?? 0;
        if (anchor.col >= nextCols) return null;
        return { row: nextRow, col: anchor.col };
      }
      return null;
    }

    const prevRow = anchor.row - 1;
    if (prevRow >= 0) {
      const prevCols = rows[prevRow]?.getVisibleCells().length ?? 0;
      if (anchor.col >= prevCols) return null;
      return { row: prevRow, col: anchor.col };
    }
    return null;
  },
}));

export function normalizeRangeForCopy(range: CellSelectionRange): CellSelectionRange {
  return normalizeRange(range);
}

/** Подключает table к стору и глобальные pointer-обработчики. Рендерить один раз вокруг таблицы. */
export function CellSelectionStoreBridge<TRow extends RowData>({
  table,
  children,
}: {
  table: Table<TRow>;
  children: React.ReactNode;
}) {
  useEffect(() => {
    useCellSelectionStore.getState().setTable(table as Table<RowData>);
    return () => {
      useCellSelectionStore.getState().setTable(null);
      clearCellElementRegistry();
    };
  }, [table]);

  useEffect(() => {
    const onPointerUp = () => useCellSelectionStore.getState().releasePointer();
    window.addEventListener('pointerup', onPointerUp);
    return () => window.removeEventListener('pointerup', onPointerUp);
  }, []);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target;
      if (!(target instanceof HTMLElement)) return;
      if (target.closest('td')) return;
      const { selection, clearSelection } = useCellSelectionStore.getState();
      if (selection != null) clearSelection();
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, []);

  return React.createElement(React.Fragment, null, children);
}

'use client';

import type { Table } from '@tanstack/react-table';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { RowData } from '@tanstack/react-table';

export type CellSelectionRange = {
  startRow: number;
  startCol: number;
  endRow: number;
  endCol: number;
};

export type SelectionEdges = { top: boolean; bottom: boolean; left: boolean; right: boolean };

type CellSelectionContextValue = {
  selection: CellSelectionRange | null;
  table: Table<RowData>;
  isPointerDown: boolean;
  isCellSelected: (rowIndex: number, colIndex: number) => boolean;
  getSelectionEdges: (rowIndex: number, colIndex: number) => SelectionEdges | null;
  startSelection: (rowIndex: number, colIndex: number) => void;
  extendSelection: (rowIndex: number, colIndex: number) => void;
  clearSelection: () => void;
};

const CellSelectionContext = React.createContext<CellSelectionContextValue | null>(null);

export function useCellSelection(options?: { required?: boolean }): CellSelectionContextValue | null {
  const ctx = React.useContext(CellSelectionContext);
  if (options?.required && ctx == null) {
    throw new Error('useCellSelection must be used within CellSelectionProvider');
  }
  return ctx;
}

function normalizeRange(range: CellSelectionRange): CellSelectionRange {
  return {
    startRow: Math.min(range.startRow, range.endRow),
    startCol: Math.min(range.startCol, range.endCol),
    endRow: Math.max(range.startRow, range.endRow),
    endCol: Math.max(range.startCol, range.endCol),
  };
}

function escapeTSVField(value: string): string {
  const needsQuotes = /[\t\r\n"]/.test(value);
  if (!needsQuotes) return value;
  return `"${value.replace(/"/g, '""')}"`;
}

function buildTSV<TRow extends RowData>(table: Table<TRow>, range: CellSelectionRange): string {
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
      const text = meta?.getExportValue && cell
        ? meta.getExportValue(cell)
        : raw != null ? String(raw) : '';
      values.push(escapeTSVField(text));
    }
    lines.push(values.join('\t'));
  }
  return lines.join('\r\n');
}

function isEditableElement(el: EventTarget | null): boolean {
  if (!el || !(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return el.isContentEditable;
}

export function CellSelectionProvider<TRow extends RowData>({
  table,
  children,
}: {
  table: Table<TRow>;
  children: React.ReactNode;
}) {
  const [selection, setSelection] = useState<CellSelectionRange | null>(null);
  const [isPointerDown, setIsPointerDown] = useState(false);
  const extendPendingRef = useRef<{ rowIndex: number; colIndex: number } | null>(null);
  const extendRafRef = useRef<number | null>(null);

  const normalizedSelection = useMemo(
    () => (selection ? normalizeRange(selection) : null),
    [selection],
  );

  const isCellSelected = useCallback(
    (rowIndex: number, colIndex: number) => {
      if (!normalizedSelection) return false;
      const n = normalizedSelection;
      return (
        rowIndex >= n.startRow &&
        rowIndex <= n.endRow &&
        colIndex >= n.startCol &&
        colIndex <= n.endCol
      );
    },
    [normalizedSelection],
  );

  const getSelectionEdges = useCallback(
    (rowIndex: number, colIndex: number): SelectionEdges | null => {
      if (!normalizedSelection) return null;
      const n = normalizedSelection;
      const inside =
        rowIndex >= n.startRow &&
        rowIndex <= n.endRow &&
        colIndex >= n.startCol &&
        colIndex <= n.endCol;
      if (!inside) return null;
      return {
        top: rowIndex === n.startRow,
        bottom: rowIndex === n.endRow,
        left: colIndex === n.startCol,
        right: colIndex === n.endCol,
      };
    },
    [normalizedSelection],
  );

  const startSelection = useCallback((rowIndex: number, colIndex: number) => {
    setIsPointerDown(true);
    setSelection({ startRow: rowIndex, startCol: colIndex, endRow: rowIndex, endCol: colIndex });
  }, []);

  const extendSelection = useCallback((rowIndex: number, colIndex: number) => {
    extendPendingRef.current = { rowIndex, colIndex };
    if (extendRafRef.current === null) {
      extendRafRef.current = requestAnimationFrame(() => {
        const pending = extendPendingRef.current;
        extendRafRef.current = null;
        extendPendingRef.current = null;
        if (pending) {
          setSelection((prev) => {
            if (!prev) {
              return {
                startRow: pending.rowIndex,
                startCol: pending.colIndex,
                endRow: pending.rowIndex,
                endCol: pending.colIndex,
              };
            }
            return { ...prev, endRow: pending.rowIndex, endCol: pending.colIndex };
          });
        }
      });
    }
  }, []);

  const clearSelection = useCallback(() => {
    extendPendingRef.current = null;
    if (extendRafRef.current !== null) {
      cancelAnimationFrame(extendRafRef.current);
      extendRafRef.current = null;
    }
    setSelection(null);
    setIsPointerDown(false);
  }, []);

  useEffect(() => {
    const onPointerUp = () => {
      setIsPointerDown(false);
    };
    window.addEventListener('pointerup', onPointerUp);
    return () => window.removeEventListener('pointerup', onPointerUp);
  }, []);

  useEffect(() => {
    return () => {
      if (extendRafRef.current !== null) {
        cancelAnimationFrame(extendRafRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isEditableElement(document.activeElement)) return;

      if (e.key === 'Escape') {
        clearSelection();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'c' && normalizedSelection) {
        const tsv = buildTSV(table, normalizedSelection);
        if (tsv) {
          void navigator.clipboard.writeText(tsv);
          e.preventDefault();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [table, normalizedSelection, clearSelection]);

  const value: CellSelectionContextValue = {
    selection,
    table: table as Table<RowData>,
    isPointerDown,
    isCellSelected,
    getSelectionEdges,
    startSelection,
    extendSelection,
    clearSelection,
  };

  return (
    <CellSelectionContext.Provider value={value}>
      {children}
    </CellSelectionContext.Provider>
  );
}

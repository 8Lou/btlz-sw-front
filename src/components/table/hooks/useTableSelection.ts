import { useState } from 'react';

export interface SelectionPoint {
  row: number;
  col: number;
}

interface UseTableSelectionProps {
  columnsLength: number;
  rowsLength: number;
}

export function useTableSelection({ columnsLength, rowsLength }: UseTableSelectionProps) {
  const [selectionStart, setSelectionStart] = useState<SelectionPoint | null>(null);
  const [selectionEnd, setSelectionEnd] = useState<SelectionPoint | null>(null);
  const [initialSelection, setInitialSelection] = useState<SelectionPoint | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Проверка, выделена ли ячейка/строка/столбец
  const isSelected = (rowIdx: number, colIdx: number) => {
    if (!selectionStart || !selectionEnd) return false;
    const rowStart = Math.min(selectionStart.row, selectionEnd.row);
    const rowEnd = Math.max(selectionStart.row, selectionEnd.row);
    const colStart = Math.min(selectionStart.col, selectionEnd.col);
    const colEnd = Math.max(selectionStart.col, selectionEnd.col);
    if (colIdx === -1) {
      return rowIdx >= rowStart && rowIdx <= rowEnd;
    }
    return rowIdx >= rowStart && rowIdx <= rowEnd && colIdx >= colStart && colIdx <= colEnd;
  };

  // Методы для выделения
  const handleCellClick = (rowIdx: number, colIdx: number, e: React.MouseEvent) => {
    if (isDragging) return;
    e.stopPropagation();
    if (e.shiftKey && initialSelection) {
      if ((rowIdx >= 0 && initialSelection.row >= 0) ||
        (rowIdx === -1 && initialSelection.row === -1) ||
        (rowIdx === -2 && initialSelection.row === -2)) {
        const rowStart = Math.min(initialSelection.row, rowIdx);
        const rowEnd = Math.max(initialSelection.row, rowIdx);
        const colStart = Math.min(initialSelection.col, colIdx);
        const colEnd = Math.max(initialSelection.col, colIdx);
        setSelectionStart({ row: rowStart, col: colStart });
        setSelectionEnd({ row: rowEnd, col: colEnd });
      }
    } else {
      const point = { row: rowIdx, col: colIdx };
      setInitialSelection(point);
      setSelectionStart(point);
      setSelectionEnd(point);
    }
  };

  const handleRowNumberClick = (rowIdx: number, e: React.MouseEvent) => {
    if (isDragging) return;
    e.preventDefault();
    e.stopPropagation();
    const point = { row: rowIdx, col: 0 };
    setInitialSelection(point);
    setSelectionStart({ row: rowIdx, col: 0 });
    setSelectionEnd({ row: rowIdx, col: columnsLength - 1 });
  };

  const handleRowNumberMouseDown = (rowIdx: number, e: React.MouseEvent) => {
    if (e.button === 0) {
      e.preventDefault();
      setIsDragging(true);
      const point = { row: rowIdx, col: -1 };
      setInitialSelection(point);
      setSelectionStart({ row: rowIdx, col: 0 });
      setSelectionEnd({ row: rowIdx, col: columnsLength - 1 });
    }
  };

  const handleRowNumberMouseEnter = (rowIdx: number) => {
    if (isDragging && initialSelection) {
      const startRow = Math.min(initialSelection.row, rowIdx);
      const endRow = Math.max(initialSelection.row, rowIdx);
      setSelectionStart({ row: startRow, col: 0 });
      setSelectionEnd({ row: endRow, col: columnsLength - 1 });
    }
  };

  const handleColumnClick = (colIdx: number, e: React.MouseEvent) => {
    if (isDragging) return;
    e.preventDefault();
    e.stopPropagation();
    const point = { row: 0, col: colIdx };
    setInitialSelection(point);
    setSelectionStart({ row: -2, col: colIdx });
    setSelectionEnd({ row: rowsLength - 1, col: colIdx });
  };

  const handleColumnMouseDown = (colIdx: number, e: React.MouseEvent) => {
    if (e.button === 0) {
      e.preventDefault();
      setIsDragging(true);
      const point = { row: 0, col: colIdx };
      setInitialSelection(point);
      setSelectionStart({ row: -2, col: colIdx });
      setSelectionEnd({ row: rowsLength - 1, col: colIdx });
    }
  };

  const handleColumnMouseEnter = (colIdx: number) => {
    if (isDragging && initialSelection) {
      const startCol = Math.min(initialSelection.col, colIdx);
      const endCol = Math.max(initialSelection.col, colIdx);
      setSelectionStart({ row: -2, col: startCol });
      setSelectionEnd({ row: rowsLength - 1, col: endCol });
    }
  };

  return {
    selectionStart,
    selectionEnd,
    initialSelection,
    isDragging,
    setIsDragging,
    setInitialSelection,
    setSelectionStart,
    setSelectionEnd,
    isSelected,
    handleCellClick,
    handleRowNumberClick,
    handleRowNumberMouseDown,
    handleRowNumberMouseEnter,
    handleColumnClick,
    handleColumnMouseDown,
    handleColumnMouseEnter,
  };
} 
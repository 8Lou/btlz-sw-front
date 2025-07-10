import { useState } from 'react';
import { RowData } from '../types/types';

export interface EditingCell {
  row: number;
  col: number;
}

interface UseTableEditingProps {
  onCellEdit?: (row: number, column: string, value: string | number) => void;
  visibleColumns: string[];
  currentData: RowData[];
  isIsoDate: (val: string) => boolean;
}

export function useTableEditing({
  onCellEdit,
  visibleColumns,
  currentData,
  isIsoDate,
}: UseTableEditingProps) {
  const [editingCell, setEditingCell] = useState<EditingCell | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [isEditing, setIsEditing] = useState(false);

  // Начать редактирование ячейки
  const startEditing = (rowIdx: number, colIdx: number) => {
    setEditingCell({ row: rowIdx, col: colIdx });
    const column = visibleColumns[colIdx];
    const currentValue = currentData[rowIdx][column];
    let valueToEdit = currentValue?.toString() || '';
    if (isIsoDate(valueToEdit)) {
      valueToEdit = valueToEdit.slice(0, 10);
    }
    setEditValue(valueToEdit);
    setIsEditing(true);
  };

  // Завершить редактирование ячейки
  const finishEditing = () => {
    setEditingCell(null);
    setIsEditing(false);
  };

  // Сохранить значение
  const saveEdit = () => {
    if (editingCell) {
      const { row, col } = editingCell;
      const column = visibleColumns[col];
      if (onCellEdit) {
        const value = typeof currentData[row][column] === 'number'
          ? Number(editValue)
          : editValue;
        onCellEdit(row, column, value);
      }
    }
    finishEditing();
  };

  // Отменить редактирование
  const cancelEdit = () => {
    finishEditing();
  };

  return {
    editingCell,
    editValue,
    isEditing,
    setEditValue,
    startEditing,
    finishEditing,
    saveEdit,
    cancelEdit,
  };
} 
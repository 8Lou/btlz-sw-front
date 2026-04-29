'use client';

import type { Cell } from '@tanstack/react-table';
import React, { useCallback } from 'react';
import { EditableCell as SharedEditableCell } from '@/shared/ui/table/cells/editable';
import { useTableData } from '../../context/TableDataContext';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { selectScrollAndActivateEditableCell } from '@/shared/lib/cellTableNavigation';
import { parseNumberValue } from '@/utils/format';
import {
  getCellElement,
  useCellSelectionStore,
} from '@/app/planning/month/[id]/store/cellSelectionStore';
import { useCellOptimisticStore } from '@/app/planning/month/[id]/store/cellOptimisticStore';

interface EditableCellProps {
  cell: Cell<MonthlyPlanningRow, number | null | undefined>;
  fieldName: keyof MonthlyPlanningRow;
  formatValue?: (val: number | string | null | undefined) => string;
  parseValue?: (str: string) => number | null;
}

export default function EditableCell({
  cell,
  fieldName,
  formatValue = (val) => (val === null || val === undefined ? '' : String(val)),
  parseValue = parseNumberValue,
}: EditableCellProps) {
  const { onUpsertAndRefetch, editableCellStore, updateRowData } = useTableData();
  const nmId = cell.row.original.nmId;
  const normalizedCell = cell as Cell<MonthlyPlanningRow, number | null>;
  const rowIndex = cell.row.index;
  const colIndex = cell.column.getIndex();

  // Точечная подписка на optimistic-патч ИМЕННО этой ячейки.
  // Селектор возвращает примитив (number | null | undefined), Object.is сравнение
  // не триггерит ререндер, если значение не менялось → правка одной ячейки не задевает остальные.
  const optimisticValue = useCellOptimisticStore(
    (s) => s.patches.get(nmId)?.[fieldName] as number | null | undefined,
  );

  const moveSelection = useCallback(
    (direction: 'right' | 'left' | 'down') => {
      const store = useCellSelectionStore.getState();
      if (!store.selection) {
        store.selectCell(rowIndex, colIndex);
      }

      const next = useCellSelectionStore.getState().getNextCell(direction);
      if (next) {
        selectScrollAndActivateEditableCell({
          getCellElement,
          cell: next,
          selectCell: (row, col) => useCellSelectionStore.getState().selectCell(row, col),
        });
      }
    },
    [colIndex, rowIndex],
  );

  const handleSave = useCallback(
    async (parsedValue: number | null | undefined) => {
      const normalizedValue = parsedValue ?? null;
      // Сравниваем с эффективным текущим значением (canonical + optimistic overlay) —
      // чтобы не делать no-op patch'ей при повторном Enter в неизменённой ячейке.
      const currentValue =
        (optimisticValue !== undefined ? optimisticValue : normalizedCell.getValue()) ?? null;

      if (currentValue === normalizedValue) {
        return;
      }

      // Оптимистично показываем введённое значение (без ререндера всей таблицы — patch в zustand)
      updateRowData(nmId, { [fieldName]: normalizedValue } as Partial<MonthlyPlanningRow>);

      // Апсерт в фоне; ошибка — откатываем и логируем
      void onUpsertAndRefetch?.([
        {
          nmId,
          [fieldName]: normalizedValue,
        },
      ]).catch((error) => {
        console.error('Не удалось сохранить ячейку, откатываю значение:', error);
        updateRowData(nmId, { [fieldName]: currentValue } as Partial<MonthlyPlanningRow>);
      });
    },
    [fieldName, nmId, normalizedCell, onUpsertAndRefetch, updateRowData, optimisticValue],
  );

  const handleInputKeyDown = useCallback(
    (
      e: React.KeyboardEvent<HTMLInputElement>,
      controls: {
        save: () => Promise<boolean>;
        saveInBackground: () => void;
        cancel: () => void;
      },
    ): boolean => {
      if (e.key === 'Enter') {
        e.preventDefault();
        controls.saveInBackground();
        moveSelection('down');
        return true;
      }

      if (e.key === 'Tab') {
        e.preventDefault();
        controls.saveInBackground();
        moveSelection(e.shiftKey ? 'left' : 'right');
        return true;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        controls.cancel();
        useCellSelectionStore.getState().selectCell(rowIndex, colIndex);
        return true;
      }

      return false;
    },
    [colIndex, moveSelection, rowIndex],
  );

  return (
    <SharedEditableCell
      cell={normalizedCell}
      editableCellStore={editableCellStore}
      onSave={handleSave}
      displayValueOverride={optimisticValue}
      formatValue={formatValue}
      parseValue={parseValue}
      activationTitle="Клик для редактирования"
      displayClassName="px-2"
      editingClassName="bg-primary-clarity-light"
      onInputKeyDown={handleInputKeyDown}
    />
  );
}

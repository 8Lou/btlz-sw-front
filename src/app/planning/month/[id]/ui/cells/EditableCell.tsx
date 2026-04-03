'use client';

import type { Cell } from '@tanstack/react-table';
import React, { useCallback } from 'react';
import { EditableCell as SharedEditableCell } from '@/shared/ui/table/cells/editable';
import { useTableData } from '../../context/TableDataContext';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { selectScrollAndActivateEditableCell } from '@/shared/lib/cellTableNavigation';
import {
  getCellElement,
  useCellSelectionStore,
} from '@/app/planning/month/[id]/store/cellSelectionStore';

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
  parseValue = (str) => {
    const num = Number(str);
    return isNaN(num) ? null : num;
  },
}: EditableCellProps) {
  const { updateRowData, onUpsertAndRefetch, editableCellStore } = useTableData();
  const nmId = cell.row.original.nmId;
  const normalizedCell = cell as Cell<MonthlyPlanningRow, number | null>;
  const rowIndex = cell.row.index;
  const colIndex = cell.column.getIndex();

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
      const currentValue = normalizedCell.getValue() ?? null;

      if (currentValue === normalizedValue) {
        return;
      }

      await onUpsertAndRefetch?.([
        {
          nmId,
          [fieldName]: normalizedValue,
        },
      ]);

      updateRowData(nmId, { [fieldName]: normalizedValue } as Partial<MonthlyPlanningRow>);
    },
    [fieldName, nmId, normalizedCell, onUpsertAndRefetch, updateRowData],
  );

  const handleInputKeyDown = useCallback(
    (
      e: React.KeyboardEvent<HTMLInputElement>,
      controls: {
        save: () => Promise<boolean>;
        cancel: () => void;
      },
    ): boolean => {
      if (e.key === 'Enter') {
        e.preventDefault();
        void (async () => {
          const saved = await controls.save();
          if (saved) {
            moveSelection('down');
          }
        })();
        return true;
      }

      if (e.key === 'Tab') {
        e.preventDefault();
        void (async () => {
          const saved = await controls.save();
          if (saved) {
            moveSelection(e.shiftKey ? 'left' : 'right');
          }
        })();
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
      formatValue={formatValue}
      parseValue={parseValue}
      activationTitle="Клик для редактирования"
      displayClassName="px-2"
      editingClassName="bg-primary-clarity-light"
      onInputKeyDown={handleInputKeyDown}
    />
  );
}

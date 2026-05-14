'use client';

import type { Cell } from '@tanstack/react-table';
import React, { useCallback } from 'react';
import { EditableCell as SharedEditableCell } from '@/shared/ui/table/cells/editable';
import { useTableData } from '../../context/TableDataContext';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { selectScrollAndActivateEditableCell } from '@/shared/lib/cellTableNavigation';
import { parseNumberValue, roundTo } from '@/utils/format';
import { parsePercentInput } from '@/app/planning/month/[id]/blocks/lib/parsers';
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
  maxValue?: number;
  /** Округлять до этого числа знаков при редактировании. По умолчанию: 0 для всех полей,
   *  кроме процентных (там сохраняется точность исходного значения). */
  editFractionDigits?: number;
}

export default function EditableCell({
  cell,
  fieldName,
  formatValue = (val) => (val === null || val === undefined ? '' : String(val)),
  parseValue = parseNumberValue,
  maxValue,
  editFractionDigits,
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

      updateRowData(nmId, { [fieldName]: normalizedValue } as Partial<MonthlyPlanningRow>);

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

  // Процентные поля хранятся как доля (0.2), но в редакторе показываем процент (20) —
  // умножаем на 100 и округляем до 2 знаков. Округление сохранения не применяется,
  // чтобы не потерять точность дробных процентов (1.75% → 0.0175).
  const isPercentField = parseValue === parsePercentInput;
  const resolvedEditFractionDigits = editFractionDigits ?? (isPercentField ? undefined : 0);
  const percentToEditStr = isPercentField
    ? (v: number | null) => (v == null ? '' : String(roundTo(v * 100, 2)))
    : undefined;
  const limitedParseValue = useCallback(
    (value: string) => {
      const parsed = parseValue(value);

      if (parsed === null || maxValue === undefined) return parsed;

      return parsed > maxValue ? maxValue : parsed;
    },
    [maxValue, parseValue],
  );

  return (
    <SharedEditableCell
      cell={normalizedCell}
      editableCellStore={editableCellStore}
      onSave={handleSave}
      editInputSelection="cursorEnd"
      displayValueOverride={optimisticValue}
      formatValue={formatValue}
      parseValue={limitedParseValue}
      editFractionDigits={resolvedEditFractionDigits}
      toEditStr={percentToEditStr}
      activationTitle=""
      displayClassName="px-2"
      editingClassName="bg-primary-clarity-light"
      onInputKeyDown={handleInputKeyDown}
    />
  );
}

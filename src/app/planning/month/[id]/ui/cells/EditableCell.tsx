'use client';

import React, { useCallback } from 'react';
import { useTableData } from '../../context/TableDataContext';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import type { Cell } from '@tanstack/react-table';
import { EditableCell as SharedEditableCell } from '@/shared/ui/table/cells/editable';

interface EditableCellProps {
  cell: Cell<MonthlyPlanningRow, number | null>;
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

  const handleSave = useCallback(
    async (parsedValue: number | null) => {
      await onUpsertAndRefetch?.([
        {
          nmId,
          [fieldName]: parsedValue,
        },
      ]);

      updateRowData(nmId, { [fieldName]: parsedValue } as Partial<MonthlyPlanningRow>);
    },
    [fieldName, nmId, onUpsertAndRefetch, updateRowData],
  );

  return (
    <SharedEditableCell
      cell={cell}
      editableCellStore={editableCellStore}
      onSave={handleSave}
      formatValue={formatValue}
      parseValue={parseValue}
      activationMode="click"
      activationTitle="Клик для редактирования"
      showActionButtons={false}
      displayClassName="px-2"
      editingClassName="bg-primary-clarity-light"
    />
  );
}

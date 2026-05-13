import { ColumnName, Row } from '@/components/baseTable/types';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import { useState } from 'react';

export interface EditingCell {
  row: number;
  col: number;
}

interface UseTableEditingProps<TRow extends Row> {
  onCellEdit?: (row: number, column: ColumnName<TRow>, value: string | number) => void;
  visibleColumns: ColumnName<TRow>[];
  currentData: TRow[];
  isIsoDate: (val: string) => boolean;
}

const NUMERIC_FIELDS: (number | string | symbol)[] = [
  'count',
  'priceWithSpp',
  'promosCosts',
  'spp',
  'priceWithoutSpp',
  'sum',
  'promoTotalCost',
  'sebesRub',
  'markirovkaRub',
  'tax',
  'vatPerc',
  'additionalCosts',
  'priemkaBaseL',
  'drr',
  'discountedPrice',
  'volume',
  'percMp',
  'turnover',
  'deliveryMpWithBuyoutRub',
  'hranenieRub',
  'buyoutPercent',
];

const BOOLEAN_FIELDS = ['review', 'cashback', 'isReturned'];

const validateNumericField = (
  column: string,
  value: string,
): { isValid: boolean; errorMessage?: string } => {
  if (!NUMERIC_FIELDS.includes(column)) {
    return { isValid: true };
  }

  if (value === '') {
    return { isValid: true };
  }

  const numValue = parseFloat(value);

  if (isNaN(numValue)) {
    return {
      isValid: false,
      errorMessage: `Поле "${column}" должно содержать только числа`,
    };
  }

  if (numValue < 0) {
    return {
      isValid: false,
      errorMessage: `Поле "${column}" не может быть отрицательным`,
    };
  }

  return { isValid: true };
};

const validateBooleanField = (
  column: string,
  value: string,
): { isValid: boolean; errorMessage?: string } => {
  if (!BOOLEAN_FIELDS.includes(column)) {
    return { isValid: true };
  }

  if (value === '') {
    return { isValid: true };
  }

  if (value !== 'Да' && value !== 'Нет') {
    return {
      isValid: false,
      errorMessage: `Поле "${column}" может быть только "Да" или "Нет"`,
    };
  }

  return { isValid: true };
};

export function useTableEditing<TRow extends Row>({
  onCellEdit,
  visibleColumns,
  currentData,
  isIsoDate,
}: UseTableEditingProps<TRow>) {
  const { showToast } = useToast();
  const [editingCell, setEditingCell] = useState<EditingCell | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [isEditing, setIsEditing] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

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
    setValidationError(null);
  };

  const finishEditing = () => {
    setEditingCell(null);
    setIsEditing(false);
    setValidationError(null);
  };

  const saveEdit = () => {
    if (editingCell) {
      const { row, col } = editingCell;
      const column = visibleColumns[col];

      const numericValidation = validateNumericField(column, editValue);

      if (!numericValidation.isValid) {
        setValidationError(numericValidation.errorMessage || 'Некорректное значение');
        showToast(numericValidation.errorMessage || 'Некорректное значение', ToastType.Error);

        return;
      }

      const booleanValidation = validateBooleanField(column, editValue);

      if (!booleanValidation.isValid) {
        setValidationError(booleanValidation.errorMessage || 'Некорректное значение');
        showToast(booleanValidation.errorMessage || 'Некорректное значение', ToastType.Error);

        return;
      }

      if (onCellEdit) {
        let value: string | number = editValue;

        if (NUMERIC_FIELDS.includes(column)) {
          value = editValue === '' ? 0 : Number(editValue);
        }

        onCellEdit(row, column, value);
      }
    }

    finishEditing();
  };

  const cancelEdit = () => {
    finishEditing();
  };

  const updateEditValue = (newValue: string) => {
    if (editingCell) {
      const column = visibleColumns[editingCell.col];

      setEditValue(newValue);

      const numericValidation = validateNumericField(column, newValue);

      if (!numericValidation.isValid) {
        setValidationError(numericValidation.errorMessage || 'Некорректное значение');

        return;
      }

      const booleanValidation = validateBooleanField(column, newValue);

      if (!booleanValidation.isValid) {
        setValidationError(booleanValidation.errorMessage || 'Некорректное значение');

        return;
      }

      setValidationError(null);
    }
  };

  return {
    editingCell,
    editValue,
    isEditing,
    validationError,
    setEditValue: updateEditValue,
    startEditing,
    finishEditing,
    saveEdit,
    cancelEdit,
  };
}

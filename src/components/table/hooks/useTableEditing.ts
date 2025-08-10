import { useState } from 'react';
import { Row } from '../types/types';
import { useToast } from "@/hooks/ToastContext";

export interface EditingCell {
  row: number;
  col: number;
}

interface UseTableEditingProps {
  onCellEdit?: (row: number, column: string, value: string | number) => void;
  visibleColumns: string[];
  currentData: Row[];
  isIsoDate: (val: string) => boolean;
}

// Список числовых полей (русские названия)
const NUMERIC_FIELDS = [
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
  // Русские названия
  'Кол-во',
  'Цена с СПП за 1 шт',
  'Затраты',
  'СПП',
  'Цена без СПП за шт',
  'Итого сумма',
  'Итого затраты'
];

// Список булевых полей (русские названия)
const BOOLEAN_FIELDS = [
  'review',
  'cashback',
  'isReturned',
  // Русские названия
  'Отзыв',
  'Выплачен кешбэк',
  'Возврат'
];

// Функция валидации числовых полей
const validateNumericField = (column: string, value: string): { isValid: boolean; errorMessage?: string } => {
  if (!NUMERIC_FIELDS.includes(column)) {
    return { isValid: true };
  }

  // Разрешаем пустую строку
  if (value === '') {
    return { isValid: true };
  }

  // Проверяем, что значение является числом
  const numValue = parseFloat(value);
  if (isNaN(numValue)) {
    return { 
      isValid: false, 
      errorMessage: `Поле "${column}" должно содержать только числа` 
    };
  }

  // Проверяем, что значение не отрицательное
  if (numValue < 0) {
    return { 
      isValid: false, 
      errorMessage: `Поле "${column}" не может быть отрицательным` 
    };
  }

  return { isValid: true };
};

// Функция валидации булевых полей
const validateBooleanField = (column: string, value: string): { isValid: boolean; errorMessage?: string } => {
  if (!BOOLEAN_FIELDS.includes(column)) {
    return { isValid: true };
  }

  // Разрешаем пустую строку
  if (value === '') {
    return { isValid: true };
  }

  // Проверяем, что значение является "Да" или "Нет"
  if (value !== 'Да' && value !== 'Нет') {
    return { 
      isValid: false, 
      errorMessage: `Поле "${column}" может быть только "Да" или "Нет"` 
    };
  }

  return { isValid: true };
};

export function useTableEditing({
  onCellEdit,
  visibleColumns,
  currentData,
  isIsoDate,
}: UseTableEditingProps) {
  const { showToast } = useToast();
  const [editingCell, setEditingCell] = useState<EditingCell | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [isEditing, setIsEditing] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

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
    setValidationError(null);
  };

  // Завершить редактирование ячейки
  const finishEditing = () => {
    setEditingCell(null);
    setIsEditing(false);
    setValidationError(null);
  };

  // Сохранить значение
  const saveEdit = () => {
    if (editingCell) {
      const { row, col } = editingCell;
      const column = visibleColumns[col];
      
      // Валидируем значение для числовых полей
      const numericValidation = validateNumericField(column, editValue);
      if (!numericValidation.isValid) {
        setValidationError(numericValidation.errorMessage || 'Некорректное значение');
        showToast(numericValidation.errorMessage || 'Некорректное значение', 'error');
        return;
      }

      // Валидируем значение для булевых полей
      const booleanValidation = validateBooleanField(column, editValue);
      if (!booleanValidation.isValid) {
        setValidationError(booleanValidation.errorMessage || 'Некорректное значение');
        showToast(booleanValidation.errorMessage || 'Некорректное значение', 'error');
        return;
      }

      if (onCellEdit) {
        let value: string | number = editValue;
        
        // Преобразуем в число для числовых полей
        if (NUMERIC_FIELDS.includes(column)) {
          value = editValue === '' ? 0 : Number(editValue);
        }
        
        onCellEdit(row, column, value);
      }
    }
    finishEditing();
  };

  // Отменить редактирование
  const cancelEdit = () => {
    finishEditing();
  };

  // Обновить значение с валидацией
  const updateEditValue = (newValue: string) => {
    if (editingCell) {
      const column = visibleColumns[editingCell.col];
      
      // Всегда обновляем значение, чтобы пользователь видел что вводит
      setEditValue(newValue);
      
      // Валидируем числовые поля
      const numericValidation = validateNumericField(column, newValue);
      if (!numericValidation.isValid) {
        setValidationError(numericValidation.errorMessage || 'Некорректное значение');
        return;
      }

      // Валидируем булевые поля
      const booleanValidation = validateBooleanField(column, newValue);
      if (!booleanValidation.isValid) {
        setValidationError(booleanValidation.errorMessage || 'Некорректное значение');
        return;
      }

      // Если все валидации прошли успешно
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
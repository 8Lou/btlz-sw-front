'use client';

import CheckIcon2 from '@/icons/CheckIcon2';
import CrossIcon from '@/icons/CrossIcon';
import { Cell } from '@tanstack/react-table';
import clsx from 'clsx';
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { NumericFormat } from 'react-number-format';
import { StoreApi, useStore } from 'zustand';
import { type CellFormat, DEFAULT_FD, resolveFormatConfig } from './editableCellFormat';
import { plainTextOverrideForInputCopy } from '@/utils/format';
import { EditableCellStore } from './useCreateEditableCellStore';

export type { CellFormat };

type NumericValue = number | null;
type EditActivationMode = 'click' | 'doubleClick';

interface EditableCellBaseProps<TRowData, TValue> {
  cell: Cell<TRowData, TValue>;
  editableCellStore: StoreApi<EditableCellStore<TRowData, TValue>>;
  onSave: (value: TValue) => Promise<void>;
  /**
   * Опциональный overlay для отображаемого значения. Если задан — display-режим
   * показывает его вместо `cell.getValue()`. Используется обёрткой EditableCell
   * для optimistic-апдейта без ререндера всей таблицы.
   */
  displayValueOverride?: TValue;
  displayClassName?: string;
  editingClassName?: string;
  maxLength?: number;
  activationMode?: EditActivationMode;
  activationTitle?: string;
  showActionButtons?: boolean;
  onInputCopy?: (e: React.ClipboardEvent<HTMLInputElement>) => void;
  onInputKeyDown?: (
    e: React.KeyboardEvent<HTMLInputElement>,
    controls: {
      save: () => Promise<boolean>;
      cancel: () => void;
    },
  ) => boolean | void;
  /**
   * Поведение курсора при входе в редактирование.
   * - `selectAll` (по умолчанию) — весь текст выделен, ввод заменяет значение.
   * - `cursorEnd` — курсор в конце (как в Google Sheets), удобно для дописывания.
   */
  editInputSelection?: 'selectAll' | 'cursorEnd';
  render?: (formattedValue: string) => React.ReactNode;
}

interface EditableCellNumericProps<TRowData> extends EditableCellBaseProps<TRowData, NumericValue> {
  format?: CellFormat;
  fractionDigits?: number;
  min?: number;
  max?: number;
  formatValue?: (val: NumericValue) => string;
  parseValue?: (str: string) => NumericValue;
}

interface EditableCellCustomProps<TRowData, TValue>
  extends EditableCellBaseProps<TRowData, TValue> {
  formatValue: (val: TValue) => string;
  parseValue: (str: string) => TValue;
  /** Округлять значение в редакторе до этого числа знаков и ограничить ввод. По умолчанию — без округления. */
  editFractionDigits?: number;
  /** Полное переопределение преобразования «значение → строка для редактора». */
  toEditStr?: (val: TValue) => string;
}

export default function EditableCell<TRowData>(
  props: EditableCellNumericProps<TRowData>,
): React.JSX.Element;
export default function EditableCell<TRowData, TValue>(
  props: EditableCellCustomProps<TRowData, TValue>,
): React.JSX.Element;
export default function EditableCell<TRowData>({
  cell,
  editableCellStore,
  onSave,
  displayValueOverride,
  displayClassName,
  editingClassName,
  maxLength,
  format,
  fractionDigits,
  min,
  max,
  formatValue,
  parseValue,
  editFractionDigits,
  toEditStr: customToEditStr,
  activationMode = 'click',
  activationTitle,
  showActionButtons = false,
  onInputCopy,
  onInputKeyDown,
  editInputSelection = 'selectAll',
  render,
}: EditableCellNumericProps<TRowData> & {
  editFractionDigits?: number;
  toEditStr?: (v: NumericValue) => string;
}) {
  // Подписываемся только на boolean isEditing — иначе при смене ячейки ререндерится каждая строка.
  const isEditing = useStore(editableCellStore, (s) => s.editingCell?.id === cell.id);
  const startEditing = useStore(editableCellStore, (s) => s.startEditing);
  const stopEditing = useStore(editableCellStore, (s) => s.stopEditing);

  const [editValue, setEditValue] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const value = displayValueOverride !== undefined ? displayValueOverride : cell.getValue();

  const fd = fractionDigits ?? (format !== undefined ? DEFAULT_FD[format] : 0);

  const { displayFn, toEditStr, parseSave, suffix, numericInputConfig } = resolveFormatConfig({
    format,
    fractionDigits: fd,
    min,
    max,
    customEditFractionDigits: editFractionDigits,
    customFormatValue: formatValue,
    customParseValue: parseValue,
    customToEditStr,
  });

  const handleStartEditing = () => {
    setEditValue(toEditStr(value));
    startEditing(cell);
  };

  const prevIsEditingRef = useRef(false);

  useLayoutEffect(() => {
    const wasEditing = prevIsEditingRef.current;

    if (isEditing && !wasEditing) {
      const seeded = editableCellStore.getState().consumePendingInitialValue();

      setEditValue(seeded != null ? seeded : toEditStr(value));
    }

    prevIsEditingRef.current = isEditing;
  }, [isEditing, value, toEditStr, editableCellStore]);

  const handleCancel = useCallback(() => {
    stopEditing();
    setEditValue('');
  }, [stopEditing]);

  const handleSave = useCallback(async () => {
    try {
      setIsSaving(true);
      await onSave(parseSave(editValue));
      stopEditing();
      setEditValue('');

      return true;
    } catch (error) {
      console.error('Failed to save cell value:', error);

      return false;
    } finally {
      setIsSaving(false);
    }
  }, [onSave, editValue, parseSave, stopEditing]);

  useEffect(() => {
    if (!isEditing || !inputRef.current) return;

    const el = inputRef.current;

    el.focus();
    // Через rAF — чтобы перебить внутреннюю логику NumericFormat, которая после
    // монтирования может сбрасывать позицию курсора.
    const applySelection = () => {
      if (!inputRef.current) return;

      const input = inputRef.current;
      const len = input.value.length;

      if (editInputSelection === 'cursorEnd') {
        input.setSelectionRange(len, len);
      } else {
        input.setSelectionRange(0, len);
      }
    };

    applySelection();
    const rafId = requestAnimationFrame(applySelection);

    return () => cancelAnimationFrame(rafId);
  }, [isEditing, editInputSelection]);

  useEffect(() => {
    if (!isEditing) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        handleCancel();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isEditing, handleCancel]);

  const handleCopy = (e: React.ClipboardEvent<HTMLInputElement>) => {
    if (onInputCopy) {
      onInputCopy(e);

      return;
    }

    const el = e.currentTarget;
    const plain = plainTextOverrideForInputCopy(el.value, el.selectionStart, el.selectionEnd);

    if (plain == null) return;

    e.preventDefault();
    e.clipboardData.setData('text/plain', plain);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (onInputKeyDown) {
      const handled = onInputKeyDown(e, {
        save: handleSave,
        cancel: handleCancel,
      });

      if (handled) return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleCancel();
    }
  };

  const resolvedActivationTitle =
    activationTitle ??
    (activationMode === 'click' ? 'Клик для редактирования' : 'Двойной клик для редактирования');

  const displayText = displayFn(value);

  if (isEditing) {
    return (
      <div
        ref={containerRef}
        className={clsx(
          'flex items-center justify-center px-2 py-1 w-full h-full',
          'border-2 border-primary-500',
          showActionButtons && 'gap-1',
          editingClassName,
        )}
      >
        <div className={clsx('flex items-center min-w-0', showActionButtons ? 'flex-1' : 'w-full')}>
          {numericInputConfig ? (
            <NumericFormat
              getInputRef={inputRef}
              value={editValue}
              onValueChange={({ value }) => setEditValue(value)}
              onKeyDown={handleKeyDown}
              onCopy={handleCopy}
              maxLength={maxLength}
              disabled={isSaving}
              decimalSeparator=","
              decimalScale={numericInputConfig.decimalScale}
              fixedDecimalScale={false}
              allowNegative={numericInputConfig.allowNegative}
              className="flex-1 min-w-0 bg-transparent outline-none text-sm text-left"
            />
          ) : (
            <>
              <input
                ref={inputRef}
                type="text"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                maxLength={maxLength}
                onKeyDown={handleKeyDown}
                onCopy={handleCopy}
                disabled={isSaving}
                className="flex-1 w-full min-w-0 bg-transparent outline-none text-sm text-left"
              />
              {suffix && <span className="text-sm text-gray-400 shrink-0 ml-0.5">{suffix}</span>}
            </>
          )}
        </div>
        {showActionButtons && (
          <div className="flex flex-col gap-1 shrink-0">
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="transition-opacity disabled:opacity-50 text-success"
              aria-label="Сохранить"
              type="button"
            >
              <CheckIcon2 width={16} height={16} className="cursor-pointer" />
            </button>
            <button
              onClick={handleCancel}
              disabled={isSaving}
              className="transition-opacity disabled:opacity-50 text-danger"
              aria-label="Отменить"
              type="button"
            >
              <CrossIcon width={16} height={16} className="cursor-pointer" />
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      data-editable-cell-trigger="true"
      onClick={activationMode === 'click' ? handleStartEditing : void 0}
      onDoubleClick={activationMode === 'doubleClick' ? handleStartEditing : void 0}
      className={clsx(
        'flex items-center justify-center px-4 py-1 text-sm cursor-pointer transition-colors w-full h-full',
        displayClassName,
      )}
      title={render ? undefined : resolvedActivationTitle}
    >
      {render ? render(displayText) : displayText}
    </div>
  );
}

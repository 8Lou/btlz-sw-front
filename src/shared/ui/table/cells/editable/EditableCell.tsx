'use client';

import { Cell } from '@tanstack/react-table';
import clsx from 'clsx';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { NumericFormat } from 'react-number-format';
import { StoreApi, useStore } from 'zustand';
import { type CellFormat, DEFAULT_FD, resolveFormatConfig } from './editableCellFormat';
import { plainTextOverrideForInputCopy } from '@/utils/format';
import { EditableCellStore } from './useCreateEditableCellStore';

export type { CellFormat };

type NumericValue = number | null;

interface EditableCellBaseProps<TRowData, TValue> {
  cell: Cell<TRowData, TValue>;
  editableCellStore: StoreApi<EditableCellStore<TRowData, TValue>>;
  onSave: (value: TValue) => Promise<void>;
  displayClassName?: string;
  maxLength?: number;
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
  displayClassName,
  maxLength,
  format,
  fractionDigits,
  min,
  max,
  formatValue,
  parseValue,
}: EditableCellNumericProps<TRowData>) {
  const editingCell = useStore(editableCellStore, (s) => s.editingCell);
  const startEditing = useStore(editableCellStore, (s) => s.startEditing);
  const stopEditing = useStore(editableCellStore, (s) => s.stopEditing);

  const isEditing = editingCell?.id === cell.id;

  const [editValue, setEditValue] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const value = cell.getValue();

  const fd = fractionDigits ?? (format !== undefined ? DEFAULT_FD[format] : 0);

  const { displayFn, toEditStr, parseSave, suffix, numericInputConfig } = resolveFormatConfig({
    format,
    fractionDigits: fd,
    min,
    max,
    customFormatValue: formatValue,
    customParseValue: parseValue,
  });

  const handleClick = () => {
    startEditing(cell);
    setEditValue(toEditStr(value));
  };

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
    } catch (error) {
      console.error('Failed to save cell value:', error);
    } finally {
      setIsSaving(false);
    }
  }, [onSave, editValue, parseSave, stopEditing]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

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
    const el = e.currentTarget;
    const plain = plainTextOverrideForInputCopy(el.value, el.selectionStart, el.selectionEnd);
    if (plain == null) return;
    e.preventDefault();
    e.clipboardData.setData('text/plain', plain);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleCancel();
    }
  };

  if (isEditing) {
    return (
      <div
        ref={containerRef}
        className={clsx(
          'flex items-center justify-center px-2 py-1 w-full h-full',
          'border border-primary-500',
        )}
      >
        {numericInputConfig ? (
          <NumericFormat
            getInputRef={inputRef}
            value={editValue}
            onValueChange={({ value }) => setEditValue(value)}
            onCopy={handleCopy}
            onKeyDown={handleKeyDown}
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
              onCopy={handleCopy}
              maxLength={maxLength}
              onKeyDown={handleKeyDown}
              disabled={isSaving}
              className="flex-1 min-w-0 bg-transparent outline-none text-sm text-left"
            />
            {suffix && <span className="text-sm text-gray-400 shrink-0 ml-0.5">{suffix}</span>}
          </>
        )}
      </div>
    );
  }

  return (
    <div
      onClick={handleClick}
      className={clsx(
        'flex items-center justify-center px-2 py-1 text-sm cursor-pointer transition-colors w-full h-full',
        displayClassName,
      )}
      title="Клик для редактирования"
    >
      {displayFn(value)}
    </div>
  );
}

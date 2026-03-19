'use client';

import CheckIcon2 from '@/icons/CheckIcon2';
import CrossIcon from '@/icons/CrossIcon';
import { Cell } from '@tanstack/react-table';
import clsx from 'clsx';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StoreApi, useStore } from 'zustand';
import { EditableCellStore } from './useCreateEditableCellStore';
import { formatNumber, parseNumberValue } from '@/utils/format';

type NumericEditableValue = number | null;

interface EditableCellBaseProps<TRowData, TValue> {
  cell: Cell<TRowData, TValue>;
  editableCellStore: StoreApi<EditableCellStore<TRowData, TValue>>;
  onSave: (value: TValue) => Promise<void>;
}

interface EditableCellNumericProps<TRowData>
  extends EditableCellBaseProps<TRowData, NumericEditableValue> {
  formatValue?: (val: NumericEditableValue) => string;
  parseValue?: (str: string) => NumericEditableValue;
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
export default function EditableCell<TRowData>(
  props:
    | EditableCellNumericProps<TRowData>
    | EditableCellCustomProps<TRowData, NumericEditableValue>,
): React.JSX.Element {
  const {
    cell,
    editableCellStore,
    onSave,
    formatValue = formatNumber,
    parseValue = parseNumberValue,
  } = props;
  const editingCell = useStore(editableCellStore, (s) => s.editingCell);
  const startEditing = useStore(editableCellStore, (s) => s.startEditing);
  const stopEditing = useStore(editableCellStore, (s) => s.stopEditing);

  const isEditing = editingCell?.id === cell.id;

  const [editValue, setEditValue] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const value = cell.getValue();

  const handleDoubleClick = () => {
    startEditing(cell);
    setEditValue(value === null || value === undefined ? '' : String(value));
  };

  const handleCancel = useCallback(() => {
    stopEditing();
    setEditValue('');
  }, [stopEditing]);

  const handleSave = useCallback(async () => {
    try {
      setIsSaving(true);
      await onSave(parseValue(editValue));
      stopEditing();
      setEditValue('');
    } catch (error) {
      console.error('Failed to save cell value:', error);
    } finally {
      setIsSaving(false);
    }
  }, [onSave, editValue, parseValue, stopEditing]);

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
          'flex items-center justify-center gap-1 px-2 py-1 w-full h-full',
          'border-2 border-primary-500',
        )}
      >
        <input
          ref={inputRef}
          type="text"
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isSaving}
          className="flex-1 min-w-0 bg-transparent outline-none text-sm text-left"
        />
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
      </div>
    );
  }

  return (
    <div
      onDoubleClick={handleDoubleClick}
      className="flex items-center justify-center px-2 py-1 text-sm cursor-pointer transition-colors w-full h-full"
      title="Двойной клик для редактирования"
    >
      {formatValue(value)}
    </div>
  );
}

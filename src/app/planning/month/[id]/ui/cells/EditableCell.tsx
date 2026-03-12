'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import CrossIcon from '@/icons/CrossIcon';
import { useTableData } from '../../context/TableDataContext';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import clsx from 'clsx';
import CheckIcon2 from '@/icons/CheckIcon2';

interface EditableCellProps {
  value: number | null;
  nmId: number;
  fieldName: keyof MonthlyPlanningRow;
  cellId: string;
  formatValue?: (val: number | string | null | undefined) => string;
  parseValue?: (str: string) => number | null;
}

/** TODO: Использовать универсальный EditableCell из table/cells. @deprecated */
export default function EditableCell({
  value,
  nmId,
  fieldName,
  cellId,
  formatValue = (val) => (val === null || val === undefined ? '' : String(val)),
  parseValue = (str) => {
    const num = Number(str);
    return isNaN(num) ? null : num;
  },
}: EditableCellProps) {
  const [editValue, setEditValue] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { updateRowData, onUpsertAndRefetch, editingCell, startEditing, stopEditing } =
    useTableData();

  const isEditing = editingCell != null && editingCell.cellId === cellId;

  const handleDoubleClick = () => {
    startEditing(nmId, fieldName, cellId);
    setEditValue(value === null ? '' : formatValue(value));
  };

  const handleCancel = useCallback(() => {
    stopEditing();
    setEditValue('');
  }, [stopEditing]);

  const handleSave = async () => {
    const parsedValue = parseValue(editValue);

    try {
      setIsSaving(true);

      await onUpsertAndRefetch?.([
        {
          nmId,
          [fieldName]: parsedValue,
        } as Record<string, unknown> & { nmId: number },
      ]);

      updateRowData(nmId, { [fieldName]: parsedValue } as Partial<MonthlyPlanningRow>);

      stopEditing();
      setEditValue('');
    } catch (error) {
      console.error('Failed to save cell value:', error);
    } finally {
      setIsSaving(false);
    }
  };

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
          'border-2 border-[color:var(--color-primary)] bg-[color:var(--color-primary-clarity)]',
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
            className="transition-opacity disabled:opacity-50 text-[color:var(--color-success)]"
            aria-label="Сохранить"
          >
            <CheckIcon2 width={16} height={16} className="cursor-pointer" />
          </button>
          <button
            onClick={handleCancel}
            disabled={isSaving}
            className="transition-opacity disabled:opacity-50 text-[color:var(--color-danger)]"
            aria-label="Отменить"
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

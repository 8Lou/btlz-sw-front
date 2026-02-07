'use client';

import React, { useEffect, useRef, useState } from 'react';
import CrossIcon from '@/icons/CrossIcon';
import { useTableData } from '../../context/TableDataContext';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import clsx from 'clsx';
import CheckIcon2 from '@/icons/CheckIcon2';

interface EditableCellProps {
  value: number | null;
  nmId: number;
  fieldName: keyof MonthlyPlanningRow;
  formatValue?: (val: number | null) => string;
  parseValue?: (str: string) => number | null;
}

export default function EditableCell({
  value,
  nmId,
  fieldName,
  formatValue = (val) => (val === null ? '' : String(val)),
  parseValue = (str) => {
    const num = Number(str);
    return isNaN(num) ? null : num;
  },
}: EditableCellProps) {
  const [editValue, setEditValue] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { updateRowData, onUpsertAndRefetch, editingCell, startEditing, stopEditing } = useTableData();
  
  const isEditing = editingCell?.nmId === nmId && editingCell?.fieldName === fieldName;

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleDoubleClick = () => {
    startEditing(nmId, fieldName);
    setEditValue(formatValue(value));
  };

  const handleCancel = () => {
    stopEditing();
    setEditValue('');
  };

  const handleSave = async () => {
    const parsedValue = parseValue(editValue);
    
    try {
      setIsSaving(true);
      
      updateRowData(nmId, { [fieldName]: parsedValue } as Partial<MonthlyPlanningRow>);
      
      await onUpsertAndRefetch?.([
        {
          nmId,
          [fieldName]: parsedValue,
        } as Record<string, unknown> & { nmId: number },
      ]);
      
      stopEditing();
      setEditValue('');
    } catch (error) {
      console.error('Failed to save cell value:', error);
      updateRowData(nmId, { [fieldName]: value } as Partial<MonthlyPlanningRow>);
    } finally {
      setIsSaving(false);
    }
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
        className={clsx(
          'flex items-center justify-center gap-1 px-2 py-1 w-full h-full',
          'border-2 border-[#762ADA] bg-[#ECECF08A]',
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
            className="hover:opacity-70 transition-opacity disabled:opacity-50"
            aria-label="Сохранить"
          >
            <CheckIcon2 width={16} height={16} color="#17C653" />
          </button>
          <button
            onClick={handleCancel}
            disabled={isSaving}
            className="hover:opacity-70 transition-opacity disabled:opacity-50"
            aria-label="Отменить"
          >
            <CrossIcon width={16} height={16} color="#F8285A" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      onDoubleClick={handleDoubleClick}
      className="flex items-center justify-center px-2 py-1 text-sm cursor-pointer hover:bg-gray-50 transition-colors w-full h-full"
      title="Двойной клик для редактирования"
    >
      {formatValue(value)}
    </div>
  );
}

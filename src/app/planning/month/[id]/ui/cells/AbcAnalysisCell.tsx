'use client';

import React, { useState, useMemo } from 'react';
import { Row } from '@tanstack/react-table';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { DropdownCell } from '@/shared/ui/dropdown-cell/DropdownCell';
import clsx from 'clsx';
import {
  AbcCategory,
  ABC_OPTIONS,
} from '../../model/AbcCategory';
import { useTableData } from '../../context/TableDataContext';

export default function AbcAnalysisCell({ row }: { row: Row<MonthlyPlanningRow> }) {
  const [isOpen, setIsOpen] = useState(false);
  const value = row.original.abc_category as AbcCategory;
  const { updateRowData, onUpsertAndRefetch } = useTableData();

  const handleSelect = async (newValue: AbcCategory) => {
    if (!ABC_OPTIONS.includes(newValue)) {
      console.error('Invalid ABC category:', newValue);
      return;
    }
    setIsOpen(false);
    try {
      updateRowData(row.original.nm_id, { abc_category: newValue });
      await onUpsertAndRefetch?.([{ nmId: row.original.nm_id, abcCategory: newValue }]);
    } catch (error) {
      console.error('Failed to update ABC category:', error);
    }
  };

  const memoizedOptions = useMemo(() => ABC_OPTIONS, []);

  const content = (
    <div
      className="bg-white border border-gray-200 rounded-md shadow-lg p-2 min-w-[180px]"
      role="listbox"
      aria-label="ABC категория"
    >
      {memoizedOptions.map((option) => (
        <button
          key={option}
          role="option"
          aria-selected={value === option}
          onClick={() => handleSelect(option)}
          className={clsx(
            'w-full text-left px-3 py-2 rounded text-sm hover:bg-gray-50 transition-colors',
            value === option && 'bg-purple-50 text-purple-700',
          )}
        >
          {option}
        </button>
      ))}
    </div>
  );

  return (
    <DropdownCell
      isOpen={isOpen}
      onToggle={() => setIsOpen(!isOpen)}
      onClose={() => setIsOpen(false)}
      content={content}
      position="bottom"
      offset={8}
    >
      <div
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label={`Текущая категория: ${value}`}
        className="flex items-center justify-between gap-2 px-2 py-1 h-full max cursor-pointer"
      >
        <span className="text-sm font-medium text-nowrap font-normal">{value}</span>
      </div>
    </DropdownCell>
  );
}
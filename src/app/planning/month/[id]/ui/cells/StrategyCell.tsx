'use client';

import React, { useState, useMemo } from 'react';
import { Row } from '@tanstack/react-table';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { DropdownCell } from '@/shared/ui/dropdown-cell/DropdownCell';
import DownIcon from '@/icons/DownIcon';
import clsx from 'clsx';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import { useTableData } from '../../context/TableDataContext';
import { Strategy, STRATEGY_OPTIONS, getStrategyTextColor } from '../../model/Strategy';

export default function StrategyCell({ row }: { row: Row<MonthlyPlanningRow> }) {
  const [isOpen, setIsOpen] = useState(false);
  const value = (row.original.strategy as Strategy) || '';
  const { updateRowData, onUpsertAndRefetch } = useTableData();
  const { showToast } = useToast();

  const handleSelect = async (newValue: Strategy) => {
    if (!STRATEGY_OPTIONS.includes(newValue)) {
      console.error('Invalid strategy:', newValue);
      return;
    }
    if (!onUpsertAndRefetch) return;

    const prevValue = row.original.strategy;
    updateRowData(row.original.nmId, { strategy: newValue });
    setIsOpen(false);

    try {
      await onUpsertAndRefetch([{ nmId: row.original.nmId, strategy: newValue }]);
    } catch {
      updateRowData(row.original.nmId, { strategy: prevValue });
      showToast('Не удалось сохранить стратегию', ToastType.Error);
    }
  };

  const memoizedOptions = useMemo(() => STRATEGY_OPTIONS, []);

  const listboxId = `strategy-listbox-${row.original.nmId}`;
  const content = (
    <div
      id={listboxId}
      className="bg-white border border-gray-200 rounded-md shadow-lg p-2 min-w-[150px]"
      role="listbox"
      aria-label="Стратегия"
      onPointerDown={(e) => e.stopPropagation()}
    >
      {memoizedOptions.map((option) => (
        <button
          key={option}
          type="button"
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
      triggerClassName="w-full h-full min-w-0"
    >
      <div
        role="combobox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        aria-label={`Текущая стратегия: ${value || 'Не выбрано'}`}
        className="flex items-center justify-between w-full h-full px-2 py-1 cursor-pointer"
      >
        <span
          className={clsx(
            'text-sm font-medium text-nowrap font-normal shrink-0',
            getStrategyTextColor(value),
          )}
        >
          {value || 'Не выбрано'}
        </span>
        <DownIcon className="w-3 h-3 shrink-0 text-gray-400" aria-hidden="true" />
      </div>
    </DropdownCell>
  );
}

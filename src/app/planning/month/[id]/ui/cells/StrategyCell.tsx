'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Row } from '@tanstack/react-table';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { DropdownCell } from '@/shared/ui/dropdown-cell/DropdownCell';
import DownIcon from '@/icons/DownIcon';
import clsx from 'clsx';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import { useTableData } from '../../context/TableDataContext';
import { Strategy, STRATEGY_OPTIONS, getStrategyTextColor } from '../../model/Strategy';
import { useCellOptimisticStore } from '../../store/cellOptimisticStore';

export default function StrategyCell({ row }: { row: Row<MonthlyPlanningRow> }) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const optimisticStrategy = useCellOptimisticStore(
    (store) => store.patches.get(row.original.nmId)?.strategy,
  );
  const value = (optimisticStrategy ?? row.original.strategy) || '';
  const { updateRowData, onUpsertAndRefetch, enqueuePlanningMutation } = useTableData();
  const { showToast } = useToast();

  const handleSelect = async (newValue: Strategy) => {
    if (!STRATEGY_OPTIONS.includes(newValue)) {
      console.error('Invalid strategy:', newValue);

      return;
    }

    if (!onUpsertAndRefetch) return;

    const prevValue = (optimisticStrategy ?? row.original.strategy) || null;

    updateRowData(row.original.nmId, { strategy: newValue });
    setIsOpen(false);

    try {
      await enqueuePlanningMutation(async () => {
        await onUpsertAndRefetch([{ nmId: row.original.nmId, strategy: newValue }]);
      });
    } catch {
      updateRowData(row.original.nmId, { strategy: prevValue });
      showToast('Не удалось сохранить стратегию', ToastType.Error);
    }
  };

  const memoizedOptions = useMemo(() => STRATEGY_OPTIONS, []);

  useEffect(() => {
    if (isOpen) {
      const index = value ? memoizedOptions.indexOf(value as Strategy) : -1;

      setHighlightedIndex(index >= 0 ? index : -1);
    } else {
      setHighlightedIndex(-1);
    }
  }, [isOpen, value, memoizedOptions]);

  const listboxId = `strategy-listbox-${row.original.nmId}`;
  const content = (
    <div
      id={listboxId}
      className="p-2 min-w-37.5 font-sans text-sm font-normal leading-[120%]"
      role="listbox"
      aria-label="Стратегия"
      onPointerDown={(e) => e.stopPropagation()}
    >
      {memoizedOptions.map((option, index) => (
        <button
          key={option}
          type="button"
          role="option"
          aria-selected={value === option}
          onMouseEnter={() => setHighlightedIndex(index)}
          onClick={() => handleSelect(option)}
          className={clsx(
            'w-full text-left px-4 py-2 rounded-lg text-sm cursor-pointer transition-colors font-sans font-normal leading-[120%]',
            value === option && 'text-primary-700',
            value !== option && 'text-black hover:bg-primary-500/20',
            highlightedIndex === index && 'bg-primary-500/20',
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

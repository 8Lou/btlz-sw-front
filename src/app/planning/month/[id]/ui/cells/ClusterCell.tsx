'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Row, Table } from '@tanstack/react-table';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { DropdownCell } from '@/shared/ui/dropdown-cell/DropdownCell';
import DownIcon from '@/icons/DownIcon';
import clsx from 'clsx';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import { useTableData } from '../../context/TableDataContext';

export default function ClusterCell({
  row,
  table,
}: {
  row: Row<MonthlyPlanningRow>;
  table: Table<MonthlyPlanningRow>;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const value = row.original.mainCluster;
  const { updateRowData, onUpsertAndRefetch } = useTableData();
  const { showToast } = useToast();

  // Options from row.clusters (from API) or fallback: unique values from table rows
  const clusterOptions = useMemo(() => {
    const fromRow = row.original.clusters;

    if (fromRow?.length) return [...fromRow].sort();

    const set = new Set<string>();

    table.getCoreRowModel().rows.forEach((r) => {
      if (r.original.mainCluster) set.add(r.original.mainCluster);
    });

    return Array.from(set).sort();
  }, [table, row.original.clusters]);

  useEffect(() => {
    if (isOpen && clusterOptions.length) {
      const index = value ? clusterOptions.indexOf(value) : -1;

      setHighlightedIndex(index >= 0 ? index : -1);
    } else {
      setHighlightedIndex(-1);
    }
  }, [isOpen, value, clusterOptions]);

  const handleSelect = async (newValue: string | null) => {
    if (!onUpsertAndRefetch) return;

    const prevValue = row.original.mainCluster;

    updateRowData(row.original.nmId, { mainCluster: newValue });
    setIsOpen(false);

    try {
      await onUpsertAndRefetch([{ nmId: row.original.nmId, mainCluster: newValue }]);
    } catch {
      updateRowData(row.original.nmId, { mainCluster: prevValue });
      showToast('Не удалось сохранить главный кластер', ToastType.Error);
    }
  };

  const content = (
    <div
      className="p-2 min-w-50 max-h-75 overflow-y-auto font-sans text-sm font-normal leading-[120%]"
      role="listbox"
      aria-label="Главный кластер"
      onPointerDown={(e) => e.stopPropagation()}
    >
      {!clusterOptions.length && (
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="w-full text-left px-4 py-2 rounded-lg text-sm text-gray-600 transition-colors cursor-pointer hover:bg-primary-500/20"
        >
          Нет кластеров
        </button>
      )}
      {clusterOptions.map((option, index) => (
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
    >
      <div className="flex h-full w-[218px] min-w-0 items-center justify-between gap-2 px-2 py-1 rounded cursor-pointer">
        <span className="min-w-0 flex-1 text-left text-sm text-gray-900 break-words">
          {value || 'Не выбрано'}
        </span>
        <DownIcon className="w-3 h-3 shrink-0 text-gray-500" />
      </div>
    </DropdownCell>
  );
}

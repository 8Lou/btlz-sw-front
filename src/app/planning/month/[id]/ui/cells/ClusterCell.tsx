'use client';

import React, { useState, useMemo } from 'react';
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
      className="bg-white border border-gray-200 rounded-md shadow-lg p-2 min-w-50 max-h-75 overflow-y-auto"
      onPointerDown={(e) => e.stopPropagation()}
    >
      {!clusterOptions.length && (
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className={clsx(
            'w-full text-left px-3 py-2 rounded text-sm hover:bg-gray-50 transition-colors',
            !value && 'bg-purple-50 text-purple-700',
          )}
        >
          Нет кластеров
        </button>
      )}
      {clusterOptions.map((option) => (
        <button
          key={option}
          type="button"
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
      <div className="flex h-full w-[218px] min-w-0 items-center justify-between gap-2 px-2 py-1 rounded cursor-pointer">
        <span className="min-w-0 flex-1 text-left text-sm text-gray-900 break-words">
          {value || 'Не выбрано'}
        </span>
        <DownIcon className="w-3 h-3 shrink-0 text-gray-500" />
      </div>
    </DropdownCell>
  );
}

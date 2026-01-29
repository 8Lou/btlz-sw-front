'use client';

import React, { useState, useMemo } from 'react';
import { Row, Table } from '@tanstack/react-table';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { DropdownCell } from '@/shared/ui/dropdown-cell/DropdownCell';
import DownIcon from '@/icons/DownIcon';
import clsx from 'clsx';

export default function ClusterCell({
  row,
  table,
}: {
  row: Row<MonthlyPlanningRow>;
  table: Table<MonthlyPlanningRow>;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const value = row.original.main_cluster;

  // Getting unique clusters from all table rows
  const clusterOptions = useMemo(() => {
    const clusters = new Set<string>();
    table.getCoreRowModel().rows.forEach((r) => {
      if (r.original.main_cluster) {
        clusters.add(r.original.main_cluster);
      }
    });
    return Array.from(clusters).sort();
  }, [table]);

  // TODO: вернуть const handleSelect = (newValue: string | null) => {
  const handleSelect = () => {
    // TODO: Добавить сохранение через API
    setIsOpen(false);
  };

  const content = (
    <div className="bg-white border border-gray-200 rounded-md shadow-lg p-2 min-w-50 max-h-75 overflow-y-auto">
      <button
        // TODO: вернуть onClick={() => handleSelect(null)}
        onClick={() => handleSelect()}
        className={clsx(
          'w-full text-left px-3 py-2 rounded text-sm hover:bg-gray-50 transition-colors',
          !value && 'bg-purple-50 text-purple-700',
        )}
      >
        Не выбрано
      </button>
      {clusterOptions.map((option) => (
        <button
          key={option}
          // TODO: вернуть onClick={() => handleSelect(option)}
          onClick={() => handleSelect()}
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

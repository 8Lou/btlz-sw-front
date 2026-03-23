import React from 'react';
import { SkuItem } from './types';
import { SkuItemRow } from './SkuItemRow';
import { SkuEmptyState } from './SkuEmptyState';

interface SkuListProps {
  items: SkuItem[];
  selectedIds: number[];
  search: string;
  onToggle: (id: number) => void;
  listRef: React.RefObject<HTMLDivElement | null>;
}

export const SkuList = ({ items, selectedIds, search, onToggle, listRef }: SkuListProps) => {
  if (items.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center px-3 py-3">
        <SkuEmptyState hasSearch={search.trim().length > 0} />
      </div>
    );
  }

  return (
    <div
      ref={listRef}
      className="flex flex-col gap-3 flex-1 px-3 py-3 overflow-y-auto overflow-x-hidden
        [&::-webkit-scrollbar]:w-1.5
        [&::-webkit-scrollbar-track]:bg-gray-15 [&::-webkit-scrollbar-track]:rounded
        [&::-webkit-scrollbar-thumb]:bg-gray-25 [&::-webkit-scrollbar-thumb]:rounded"
    >
      {items.map((item) => (
        <SkuItemRow
          key={item.id}
          item={item}
          selected={selectedIds.includes(item.id)}
          onToggle={onToggle}
        />
      ))}
    </div>
  );
};

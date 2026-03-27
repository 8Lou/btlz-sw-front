'use client';

import SearchIcon from '@/icons/SearchIcon';
import Input from '@/shared/ui/input/Input';
import { ChangeEvent, useRef, useState } from 'react';
import { SkuActions } from './SkuActions';
import { SkuList } from './SkuList';
import { SkuSelectAll } from './SkuSelectAll';
import { SkuItem } from './types';

interface Props {
  onClose: () => void;
  onApply: (selectedIds: number[]) => void;
  items: SkuItem[];
  value?: number[];
  // TODO: Убрать этот проп и вернуть мультиселект когда бэкенд поддержит множественный выбор SKU
  isSingleSelect?: boolean;
}

export type SkuSelectModalProps = Props;

export const SkuSelectModal = ({
  onClose,
  onApply,
  items,
  value = [],
  isSingleSelect = false,
}: Props) => {
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>(value);
  const initialIds = useRef<number[]>(value);
  const listRef = useRef<HTMLDivElement>(null);

  const filtered = items.filter(
    (item) =>
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.nmId.includes(search) ||
      item.vendorCode.toLowerCase().includes(search.toLowerCase()),
  );

  const isAllSelected =
    filtered.length > 0 && filtered.every((item) => selectedIds.includes(item.id));
  const isIndeterminate = filtered.some((item) => selectedIds.includes(item.id)) && !isAllSelected;

  const toggle = (id: number) => {
    if (isSingleSelect) {
      setSelectedIds((prev) => (prev.includes(id) ? [] : [id]));
    } else {
      setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
    }
  };

  const toggleAll = () => {
    const filteredIds = filtered.map((i) => i.id);
    if (isAllSelected) {
      setSelectedIds((prev) => prev.filter((id) => !filteredIds.includes(id)));
      return;
    }
    setSelectedIds((prev) => [...new Set([...prev, ...filteredIds])]);
  };

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => setSearch(e.target.value);
  const handleReset = () => setSelectedIds(initialIds.current);
  const handleApply = () => {
    onApply(selectedIds);
    onClose();
  };

  return (
    <div className="flex flex-col w-75 h-107 bg-white border border-white rounded-lg py-2">
      <div className="w-full px-3 pb-3 border-b border-gray-300">
        <Input
          size="sm"
          placeholder="Поиск"
          prefixIcon={<SearchIcon width={16} height={16} color="var(--color-gray-600)" />}
          value={search}
          onChange={handleSearchChange}
          className="text-sm!"
        />
      </div>

      <SkuList
        items={filtered}
        selectedIds={selectedIds}
        search={search}
        onToggle={toggle}
        listRef={listRef}
      />

      {filtered.length > 0 && !isSingleSelect && (
        <SkuSelectAll
          isAllSelected={isAllSelected}
          isIndeterminate={isIndeterminate}
          onToggleAll={toggleAll}
        />
      )}

      <SkuActions onApply={handleApply} onReset={handleReset} />
    </div>
  );
};

export default SkuSelectModal;

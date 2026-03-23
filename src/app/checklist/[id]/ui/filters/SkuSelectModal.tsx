'use client';

import React, { Suspense, useState, useRef, useEffect } from 'react';
import SearchIcon from '@/icons/SearchIcon';
import Input from '@/shared/ui/input/Input';
import { SkuList } from './sku-select/SkuList';
import { SkuListSkeleton } from './sku-select/SkuListSkeleton';
import { SkuSelectAll } from './sku-select/SkuSelectAll';
import { SkuActions } from './sku-select/SkuActions';

//TODO мок данные
const MOCK_SKU_ITEMS = [
  { id: 1, title: 'Костюм купальный женский', nmId: '219065263', vendorCode: 'р-001-81' },
  { id: 2, title: 'Ремень мужской кожаный', nmId: '318274651', vendorCode: 'р-002-14' },
  { id: 3, title: 'Платье летнее льняное', nmId: '421853920', vendorCode: 'р-003-55' },
  { id: 4, title: 'Футболка базовая белая', nmId: '512947302', vendorCode: 'р-004-22' },
  { id: 5, title: 'Джинсы прямые синие', nmId: '637182049', vendorCode: 'р-005-77' },
  { id: 6, title: 'Кроссовки беговые', nmId: '748391025', vendorCode: 'р-006-33' },
  { id: 7, title: 'Куртка зимняя пуховая', nmId: '859204716', vendorCode: 'р-007-89' },
];

export interface SkuSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (selectedIds: number[]) => void;
}

export const SkuSelectModal = ({ isOpen, onClose, onApply }: SkuSelectModalProps) => {
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && listRef.current) {
      listRef.current.scrollTop = 0;
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filtered = MOCK_SKU_ITEMS.filter(
    (item) =>
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.nmId.includes(search) ||
      item.vendorCode.toLowerCase().includes(search.toLowerCase()),
  );

  const isAllSelected =
    filtered.length > 0 && filtered.every((item) => selectedIds.includes(item.id));
  const isIndeterminate = filtered.some((item) => selectedIds.includes(item.id)) && !isAllSelected;

  const toggle = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const toggleAll = () => {
    const filteredIds = filtered.map((i) => i.id);
    if (isAllSelected) {
      setSelectedIds((prev) => prev.filter((id) => !filteredIds.includes(id)));
      return;
    }
    setSelectedIds((prev) => [...new Set([...prev, ...filteredIds])]);
  };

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
          onChange={(e) => setSearch(e.target.value)}
          className="!text-sm"
        />
      </div>

      {/* Suspense-граница: когда MOCK_SKU_ITEMS заменится на реальный async-запрос,
          SkuList начнёт suspend и fallback покажет скелетон без изменений в родителе */}
      <Suspense fallback={<SkuListSkeleton />}>
        <SkuList
          items={filtered}
          selectedIds={selectedIds}
          search={search}
          onToggle={toggle}
          listRef={listRef}
        />
      </Suspense>

      {filtered.length > 0 && (
        <SkuSelectAll
          isAllSelected={isAllSelected}
          isIndeterminate={isIndeterminate}
          onToggleAll={toggleAll}
        />
      )}

      <SkuActions onApply={handleApply} onReset={() => setSelectedIds([])} />
    </div>
  );
};

export default SkuSelectModal;

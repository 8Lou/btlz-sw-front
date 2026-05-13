'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useSkuSelectStore } from '../model/skuSelectStore';
import { SkuActions } from './SkuActions';
import { SkuList } from './SkuList';
import { SkuSelectAll } from './SkuSelectAll';
import { SkuItem } from './types';

interface Props {
  onClose: () => void;
  onApply: (selectedIds: number[]) => void;
  onSingleSelect?: (item: SkuItem) => void;
  items: SkuItem[];
  value?: number[];
  isSingleSelect?: boolean;
  showSelectAll?: boolean;
}

export type SkuSelectModalProps = Props;

export const SkuSelectModal = ({
  onClose,
  onApply,
  onSingleSelect,
  items,
  value = [],
  isSingleSelect = false,
  showSelectAll = true,
}: Props) => {
  const setIsSingleSelect = useSkuSelectStore((s) => s.setIsSingleSelect);

  useEffect(() => {
    setIsSingleSelect(isSingleSelect);
  }, [isSingleSelect, setIsSingleSelect]);

  const effectiveInitialIds = value;
  const [selectedIds, setSelectedIds] = useState<number[]>(effectiveInitialIds);
  const initialIds = useRef<number[]>(effectiveInitialIds);
  const listRef = useRef<HTMLDivElement>(null);

  const sortedItems = useMemo(
    () =>
      [...items].sort((a, b) => {
        const aSelected = initialIds.current.includes(a.id) ? 0 : 1;
        const bSelected = initialIds.current.includes(b.id) ? 0 : 1;

        return aSelected - bSelected;
      }),
    [items],
  );

  const isAllSelected = items.length > 0 && items.every((item) => selectedIds.includes(item.id));
  const isIndeterminate = items.some((item) => selectedIds.includes(item.id)) && !isAllSelected;

  const toggle = (id: number) => {
    if (isSingleSelect) {
      setSelectedIds([id]);
    } else {
      setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
    }
  };

  const toggleAll = () => {
    const itemIds = items.map((i) => i.id);

    if (isAllSelected) {
      setSelectedIds((prev) => prev.filter((id) => !itemIds.includes(id)));

      return;
    }

    setSelectedIds((prev) => [...new Set([...prev, ...itemIds])]);
  };

  const handleReset = () => onClose();
  const handleApply = () => {
    if (isSingleSelect) {
      const item = items.find((i) => i.id === selectedIds[0]);

      if (item) onSingleSelect?.(item);
    }

    onApply(selectedIds);
    onClose();
  };

  return (
    <div className="flex flex-col w-75 h-107 bg-white border border-white rounded-lg py-2">
      <SkuList
        items={sortedItems}
        selectedIds={selectedIds}
        search=""
        onToggle={toggle}
        listRef={listRef}
      />

      {items.length > 0 && !isSingleSelect && showSelectAll && (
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

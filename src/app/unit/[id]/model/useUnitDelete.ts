'use client';

import { deleteUnitData } from '@/api/api';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import { useState } from 'react';
import type { UnitRow } from './UnitRow';

interface UseUnitDeleteOptions {
  workspaceId: number;
  onSuccess: () => void;
}

export function useUnitDelete({ workspaceId, onSuccess }: UseUnitDeleteOptions) {
  const { showToast } = useToast();
  const [selectedItems, setSelectedItems] = useState<UnitRow[]>([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const createDeleteItem = (item: UnitRow) => ({
    workspaceId,
    sid: String(item.sid ?? ''),
    date: String(item.date ?? ''),
    nmId: String(item.nmId ?? ''),
  });

  const handleDeleteConfirmed = async () => {
    setIsDeleting(true);

    try {
      const body =
        selectedItems.length === 1
          ? createDeleteItem(selectedItems[0])
          : { items: selectedItems.map(createDeleteItem) };

      await deleteUnitData(body);
      showToast('Удаление успешно', ToastType.Access);
      setIsDeleteModalOpen(false);
      setSelectedItems([]);
      onSuccess();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Ошибка удаления', ToastType.Error);
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    selectedItems,
    setSelectedItems,
    isDeleteModalOpen,
    setIsDeleteModalOpen,
    isDeleting,
    handleDeleteConfirmed,
  };
}

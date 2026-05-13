'use client';

import { useCallback, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { useTableData } from '@/app/planning/month/[id]/context/TableDataContext';
import type { PopoverRef } from '@/shared/ui/popover/types';

/** подтверждение удаления SKU из плана месяца и вызов onRemoveSkuFromMonth */
export function useProductCellDeleteFlow(nmId: number | null | undefined) {
  const { onRemoveSkuFromMonth } = useTableData();
  const menuPopoverRef = useRef<PopoverRef>(null);
  const confirmPopoverRef = useRef<PopoverRef>(null);

  const [isCellHovered, setIsCellHovered] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const showActions = Boolean(onRemoveSkuFromMonth && nmId != null);

  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
    menuPopoverRef.current?.hide();
  }, []);

  const handleMenuVisibleChange = useCallback((visible: boolean) => {
    setIsMenuOpen(visible);
  }, []);

  const handleOpenConfirm = useCallback(
    (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      closeMenu();
      // После закрытия портала поповера откладываем открытие модалки, иначе document-click
      // поповера может сбросить состояние в том же тике, что и клик по пункту меню.
      window.setTimeout(() => setIsConfirmOpen(true), 0);
    },
    [closeMenu],
  );

  const closeConfirmModal = useCallback(() => {
    setIsConfirmOpen(false);
    confirmPopoverRef.current?.hide();
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!onRemoveSkuFromMonth || nmId == null) return;

    setIsDeleting(true);

    try {
      await onRemoveSkuFromMonth(nmId);
      setIsConfirmOpen(false);
    } finally {
      setIsDeleting(false);
    }
  }, [onRemoveSkuFromMonth, nmId]);

  const onCellMouseEnter = useCallback(() => setIsCellHovered(true), []);
  const onCellMouseLeave = useCallback(() => setIsCellHovered(false), []);

  const moreBtnVisible = isCellHovered || isMenuOpen;

  return {
    menuPopoverRef,
    confirmPopoverRef,
    isMenuOpen,
    isConfirmOpen,
    isDeleting,
    showActions,
    moreBtnVisible,
    onCellMouseEnter,
    onCellMouseLeave,
    closeMenu,
    handleMenuVisibleChange,
    handleOpenConfirm,
    closeConfirmModal,
    handleConfirmDelete,
  };
}

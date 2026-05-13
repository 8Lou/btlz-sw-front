'use client';

import React, { useCallback, useRef, useState } from 'react';
import { TrashIcon } from '@/icons';
import Popover from '@/shared/ui/popover/PopoverWithTriggerRoot';
import { DeleteConfirmPopoverContent } from '@/shared/ui/popover/DeleteConfirmPopoverContent';
import type { PopoverRef } from '@/shared/ui/popover/types';

interface Props {
  onDelete: () => Promise<void>;
  confirmTitle?: string;
}

export const DeleteTableRowActionCell = ({
  onDelete,
  confirmTitle = 'Удалить эту запись?',
}: Props) => {
  const popoverRef = useRef<PopoverRef>(null);
  const [isDeletePopoverOpen, setIsDeletePopoverOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleClose = useCallback(() => {
    setIsDeletePopoverOpen(false);
    popoverRef.current?.hide();
  }, []);

  const handleVisibleChange = useCallback((visible: boolean) => {
    setIsDeletePopoverOpen(visible);
  }, []);

  const handleDelete = useCallback(async () => {
    setIsDeleting(true);

    try {
      await onDelete();
      handleClose();
    } catch (e) {
      console.error(e instanceof Error ? e.message : 'Ошибка удаления');
    } finally {
      setIsDeleting(false);
    }
  }, [handleClose, onDelete]);

  return (
    <Popover
      ref={popoverRef}
      trigger="click"
      placement="top"
      offset={8}
      visible={isDeletePopoverOpen}
      onVisibleChange={handleVisibleChange}
      clickOutSideClb={handleClose}
      zIndex={2000}
      content={
        <DeleteConfirmPopoverContent
          title={confirmTitle}
          onClose={handleClose}
          onConfirm={handleDelete}
          isLoading={isDeleting}
        />
      }
    >
      <TrashIcon className="text-gray-600 hover:text-primary-500" />
    </Popover>
  );
}

'use client';

import React, { useCallback, useRef, useState } from 'react';
import Button from '@/shared/ui/button/Button';
import { TrashIcon } from '@/icons';
import Popover from '@/shared/ui/popover/PopoverWithTriggerRoot';
import type { PopoverRef } from '@/shared/ui/popover/types';

interface Props {
  onDelete: () => Promise<void>;
  confirmTitle?: string;
}

export function DeleteTableRowActionCell({
  onDelete,
  confirmTitle = 'Удалить эту запись?',
}: Props) {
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
        <div className="w-39.75 h-30 p-4">
          <div className="text-xs text-gray-700 pb-2.25 border-b border-b-gray-20 mb-2">
            {confirmTitle}
          </div>
          <div className="flex flex-col justify-center gap-1.5">
            <Button
              size="xs"
              variant="ghost"
              className="cursor-pointer font-medium text-red-600"
              disabled={isDeleting}
              onClick={handleDelete}
            >
              Удалить
            </Button>
            <Button
              variant="ghost"
              size="xs"
              onClick={handleClose}
              className="cursor-pointer font-medium text-gray-700"
              disabled={isDeleting}
            >
              Отменить
            </Button>
          </div>
        </div>
      }
    >
      <TrashIcon className="text-gray-600 hover:text-primary-500" />
    </Popover>
  );
}

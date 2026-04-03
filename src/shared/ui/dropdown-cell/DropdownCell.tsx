'use client';

import React, { ReactNode, useCallback } from 'react';
import clsx from 'clsx';
import Popover from '@/shared/ui/popover/Popover';
import styles from './DropdownCell.module.scss';

export type DropdownCellPosition = 'top' | 'bottom' | 'left' | 'right';
export type DropdownCellAlign = 'start' | 'center' | 'end';

export const DropdownCell = ({
  isOpen,
  onToggle,
  onClose,
  content,
  children,
  position = 'bottom',
  offset = 17,
  align,
  offsetX,
  offsetY,
  triggerClassName,
  clickAreaClassName,
}: {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  content: ReactNode;
  children: ReactNode;
  position?: DropdownCellPosition;
  offset?: number;
  align?: DropdownCellAlign;
  offsetX?: number;
  offsetY?: number;
  triggerClassName?: string;
  clickAreaClassName?: string;
}) => {
  const handleToggle = useCallback(() => {
    onToggle();
  }, [onToggle]);

  return (
    <Popover
      isOpen={isOpen}
      onClose={onClose}
      position={position}
      offset={offset}
      align={align}
      offsetX={offsetX}
      offsetY={offsetY}
      content={content}
      triggerClassName={triggerClassName}
    >
      <div
        data-skip-table-cell-selection
        className={clsx(styles.clickArea, clickAreaClassName)}
        onClick={handleToggle}
      >
        {children}
      </div>
    </Popover>
  );
};

'use client';

import React from 'react';
import clsx from 'clsx';
import { handleKeyboardActivation } from '@/shared/utils/keyboardUtils';

type SidebarButtonProps = {
  onClick: (e: React.MouseEvent) => void;
  requiresWorkspace: boolean;
  Icon: React.ComponentType<{ color: string }>;
  label: string;
  href: string;
  isActive: boolean;
  isDisabled: boolean;
  isCollapsed: boolean;
};

export const SidebarButton: React.FC<SidebarButtonProps> = ({
  onClick,
  requiresWorkspace,
  Icon,
  href,
  label,
  isActive,
  isDisabled,
  isCollapsed,
}) => {
  const isAble = !isDisabled && (href || requiresWorkspace);

  const handleClick = (e: React.MouseEvent) => {
    if (!isAble) return;

    onClick(e);
  };

  return (
    <div
      className={clsx('flex cursor-pointer w-full', {
        'justify-center': isCollapsed,
        'justify-start': !isCollapsed,
      })}
    >
      <div
        onClick={handleClick}
        className={clsx(
          'flex items-center p-3 text-gray-800 transition-all duration-200 rounded-lg overflow-x-hidden',
          {
            'font-medium bg-gray-100': isActive,
            'font-normal': !isActive,
            'cursor-not-allowed': !isAble,
            'opacity-50': !isAble,
            'w-full': !isCollapsed,
          },
        )}
        role="link"
        tabIndex={0}
        onKeyDown={(e) =>
          handleKeyboardActivation(e, () => handleClick(e as unknown as React.MouseEvent))
        }
      >
        <div className="flex-shrink-0">
          <Icon color={isActive ? 'var(--color-primary-600)' : 'var(--color-gray-500)'} />
        </div>
        {!isCollapsed && (
          <span className="ml-3 text-base overflow-hidden whitespace-nowrap inline-block">
            {label}
          </span>
        )}
      </div>
    </div>
  );
};

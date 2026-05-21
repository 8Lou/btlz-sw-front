'use client';

import clsx from 'clsx';
import type { ReactNode } from 'react';

export interface SegmentTabOption {
  id: string;
  label: ReactNode;
  trailing?: ReactNode;
  disabled?: boolean;
  title?: string;
}

interface Props {
  options: SegmentTabOption[];
  activeId: string;
  onSelect: (id: string) => void;
  ariaLabel: string;
}

export const SegmentTabs = ({ options, activeId, onSelect, ariaLabel }: Props) => (
  <div
    className="flex w-full max-w-full flex-wrap rounded-xl bg-white p-1 shadow-sm"
    role="tablist"
    aria-label={ariaLabel}
  >
    {options.map((option) => {
      const isActive = option.id === activeId;

      const handleClick = () => {
        if (option.disabled) return;

        onSelect(option.id);
      };

      return (
        <button
          key={option.id}
          type="button"
          role="tab"
          aria-selected={isActive}
          disabled={option.disabled}
          title={option.title}
          onClick={handleClick}
          className={clsx(
            'inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg px-4 text-sm transition-all duration-150',
            {
              'bg-primary-500 text-white': isActive && !option.disabled,
              'bg-transparent text-gray-700 hover:bg-primary-light hover:text-primary-500':
                !isActive && !option.disabled,
              'cursor-not-allowed bg-transparent text-gray-400 opacity-60': option.disabled,
            },
          )}
        >
          {option.label}
          {option.trailing}
        </button>
      );
    })}
  </div>
);

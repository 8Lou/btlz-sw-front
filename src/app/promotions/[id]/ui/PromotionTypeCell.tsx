'use client';

import DownIcon from '@/icons/DownIcon';
import { DropdownCell } from '@/shared/ui/dropdown-cell/DropdownCell';
import clsx from 'clsx';
import React, { useCallback, useMemo, useState } from 'react';

const DEFAULT_TYPE = { value: undefined, label: 'Выберите', theme: '' } as const;

const PROMOTION_TYPE_OPTIONS = [
  { value: 0, label: 'Раздача', theme: 'text-success' },
  { value: 1, label: 'Самовыкуп', theme: 'text-warning' },
] as const;

const getPromotionTypeOption = (value: number | null | undefined) => {
  const matched = PROMOTION_TYPE_OPTIONS.find((option) => option.value === value);

  return matched ?? DEFAULT_TYPE;
};

interface Props {
  value: number | null;
  onChange: (next: number) => Promise<void> | void;
  className?: string;
  error?: boolean;
}

export const PromotionTypeCell = ({ value, onChange, className, error = false }: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const { label, theme } = getPromotionTypeOption(value);
  const handleOptionClick = useCallback(
    async (next: number) => {
      await onChange(next);
      setIsOpen(false);
    },
    [onChange],
  );

  const content = useMemo(
    () => (
      <div
        className="p-2 min-w-30 font-sans text-sm font-normal leading-[120%]"
        role="listbox"
        aria-label="Тип раздачи"
        onPointerDown={(e) => e.stopPropagation()}
      >
        {PROMOTION_TYPE_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            role="option"
            aria-selected={value === option.value}
            onClick={() => handleOptionClick(option.value)}
            className={clsx(
              'w-full text-left px-3 py-2 rounded-lg text-sm cursor-pointer transition-colors',
              value === option.value ? 'text-primary-700' : 'text-black hover:bg-primary-500/20',
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    ),
    [handleOptionClick, value],
  );

  return (
    <DropdownCell
      isOpen={isOpen}
      onToggle={() => setIsOpen((state) => !state)}
      onClose={() => setIsOpen(false)}
      content={content}
      position="bottom"
      offset={8}
      triggerClassName={clsx(
        'w-full h-full min-w-0',
        error && 'border-red-500 focus-within:border-red-500 focus-within:ring-red-500/20',
        className,
      )}
    >
      <div className="flex items-center justify-between w-full h-full px-3 py-1 cursor-pointer">
        <span className={clsx('text-sm font-normal shrink-0', !value && 'text-gray-500', theme)}>
          {label}
        </span>
        <DownIcon className="w-3 h-3 shrink-0 text-gray-400" aria-hidden="true" />
      </div>
    </DropdownCell>
  );
}

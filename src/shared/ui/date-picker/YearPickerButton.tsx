import React, { Ref } from 'react';
import clsx from 'clsx';
import { CalendarIcon } from '@/icons/CalendarIcon';

const CALENDAR_ICON_SIZE = 16;

interface YearPickerButtonProps {
  value?: string;
  onClick?: () => void;
  className?: string;
  displayValue?: string;
  ref?: Ref<HTMLButtonElement>;
}

export const YearPickerButton = ({
  onClick,
  className,
  displayValue,
  ref,
}: YearPickerButtonProps) => {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      className={clsx(
        'flex items-center justify-between',
        'h-10 w-37.5 px-3',
        'rounded-md border border-gray-300',
        'bg-white text-sm text-text-primary',
        'hover:bg-bg-hover transition-colors',
        className,
      )}
    >
      <span>{displayValue}</span>
      <CalendarIcon
        width={CALENDAR_ICON_SIZE}
        height={CALENDAR_ICON_SIZE}
        color="var(--color-gray-500)"
      />
    </button>
  );
};

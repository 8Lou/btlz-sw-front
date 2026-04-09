import React from 'react';
import clsx from 'clsx';
import { CalendarIcon } from '@/icons/CalendarIcon';

const CALENDAR_ICON_SIZE = 16;
const CALENDAR_ICON_COLOR = 'var(--color-gray-500)';

interface MonthPickerButtonProps {
  value?: string;
  onClick?: () => void;
  className?: string;
  displayValue?: string;
}

export const MonthPickerButton = React.forwardRef<HTMLButtonElement, MonthPickerButtonProps>(
  function MonthPickerButton({ value, onClick, className, displayValue }, ref) {
    const displayText = displayValue || (value ? value.split(' ')[0] : 'Месяц');

    return (
      <button
        ref={ref}
        type="button"
        onClick={onClick}
        className={clsx(
          'flex items-center justify-between',
          'h-8 w-full min-w-37.5 px-4',
          'rounded-md border border-border-input',
          'bg-white text-sm text-text-primary',
          'hover:bg-bg-hover transition-colors',
          className,
        )}
      >
        <span>{displayText}</span>
        <CalendarIcon
          width={CALENDAR_ICON_SIZE}
          height={CALENDAR_ICON_SIZE}
          color={CALENDAR_ICON_COLOR}
        />
      </button>
    );
  },
);

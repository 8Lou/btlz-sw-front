'use client';

import { format } from 'date-fns';
import clsx from 'clsx';
import DatePicker from './DatePicker';
import { CalendarIcon } from '@/public/images/icons/CalendarIcon';

interface DateRangePickerProps {
  startDate: Date | null;
  endDate: Date | null;
  onStartDateChange: (date: Date | null) => void;
  onEndDateChange: (date: Date | null) => void;
  minDate?: Date;
  maxDate?: Date;
  className?: string;
  placeholder?: string;
}

export function DateRangePicker({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  minDate,
  maxDate,
  className,
  placeholder = 'дд.мм.гггг - дд.мм.гггг',
}: DateRangePickerProps) {
  const handleDateRangeChange = (dates: [Date | null, Date | null] | null) => {
    const [start, end] = dates ?? [null, null];
    onStartDateChange(start);
    onEndDateChange(end);
  };

  const label =
    startDate && endDate
      ? `${format(startDate, 'dd.MM.yyyy')} - ${format(endDate, 'dd.MM.yyyy')}`
      : placeholder;

  return (
    <div
      className={clsx(
        'h-full flex items-center justify-center text-center',
        'bg-background rounded-md border border-gray-300',
        'transition-all duration-200 ease-in-out',
        'focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/20',
      )}
    >
      <DatePicker
        selectsRange
        startDate={startDate}
        endDate={endDate}
        onChange={handleDateRangeChange}
        minDate={minDate}
        maxDate={maxDate}
        popperPlacement="bottom-start"
        popperProps={{ strategy: 'fixed' }}
        popperClassName="z-25!"
        enableTabLoop={false}
        showPopperArrow={false}
        customInput={
          <button
            type="button"
            className={clsx(
              'group w-38 h-full flex items-center justify-between text-center px-0 py-0 bg-transparent text-sm px-2.5 py-2',
              'cursor-pointer text-xs leading-tight text-gray-800',
              className,
            )}
          >
            <span>{label}</span>
            <span
              className={clsx(
                'text-gray-500 transition-colors',
                'group-hover:text-primary-500 group-focus:text-primary-500 group-focus-visible:text-primary-500',
              )}
            >
              <CalendarIcon color="currentColor" />
            </span>
          </button>
        }
      />
    </div>
  );
}

'use client';

import { ru } from 'date-fns/locale/ru';
import { format } from 'date-fns';
import DatePicker from './DatePicker';
import { DayPickerButton } from './DayPickerButton';
import { DateFormat } from '@/shared/types/enums';

interface DayPickerProps {
  date: Date | null;
  onDateChange: (date: Date | null) => void;
  placeholder?: string;
  className?: string;
  minDate?: Date;
  maxDate?: Date;
  disabled?: boolean;
}

export function DayPicker({
  date,
  onDateChange,
  placeholder,
  className,
  minDate,
  maxDate,
  disabled,
}: DayPickerProps) {
  const formattedValue = date ? format(date, DateFormat.Date) : '';

  return (
    <DatePicker
      selected={date}
      onChange={onDateChange}
      dateFormat={DateFormat.Date}
      locale={ru}
      minDate={minDate}
      maxDate={maxDate}
      disabled={disabled}
      popperPlacement="bottom-start"
      popperProps={{ strategy: 'fixed' }}
      enableTabLoop={false}
      showPopperArrow={false}
      customInput={
        <DayPickerButton placeholder={placeholder} className={className} value={formattedValue} />
      }
    />
  );
}

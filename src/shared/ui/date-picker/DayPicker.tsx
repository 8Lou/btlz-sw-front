'use client';

import { ru } from 'date-fns/locale/ru';
import { format, max, startOfDay, subDays } from 'date-fns';
import DatePicker from './DatePicker';
import { DayPickerButton } from './DayPickerButton';
import { DateFormat } from '@/shared/types/enums';

interface DayPickerProps {
  date: Date | null;
  onDateChange: (date: Date | null) => void;
  placeholder?: string;
  className?: string;
  label?: string;
  showIcon?: boolean;
  minSelectablePastDays?: number;
  minDate?: Date;
  maxDate?: Date;
  disabled?: boolean;
}

export const DayPicker = ({
  date,
  onDateChange,
  placeholder,
  className,
  label,
  showIcon,
  minSelectablePastDays,
  minDate,
  maxDate,
  disabled,
}: DayPickerProps) => {
  const formattedValue = date ? format(date, DateFormat.DefaultDateFormat) : '';

  const relativeMinDate =
    minSelectablePastDays != null
      ? startOfDay(subDays(new Date(), minSelectablePastDays))
      : undefined;

  const effectiveMinDate =
    minDate && relativeMinDate ? max([minDate, relativeMinDate]) : (minDate ?? relativeMinDate);

  const isSelectableDate = (day: Date) => {
    if (!effectiveMinDate) return true;

    return startOfDay(day) >= startOfDay(effectiveMinDate);
  };

  return (
    <DatePicker
      selected={date}
      onChange={onDateChange}
      dateFormat={DateFormat.DefaultDateFormat}
      locale={ru}
      minDate={minDate}
      filterDate={isSelectableDate}
      maxDate={maxDate}
      disabled={disabled}
      popperPlacement="bottom-start"
      popperProps={{ strategy: 'fixed' }}
      enableTabLoop={false}
      showPopperArrow={false}
      customInput={
        <DayPickerButton
          placeholder={placeholder}
          className={className}
          label={label}
          showIcon={showIcon}
          value={formattedValue}
        />
      }
    />
  );
}

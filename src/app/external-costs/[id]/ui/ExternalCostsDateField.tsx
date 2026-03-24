'use client';

import React, { useCallback, useState } from 'react';
import clsx from 'clsx';
import DatePicker from '@/shared/ui/date-picker';
import { ru } from 'date-fns/locale/ru';
import { CalendarIcon } from '@/icons/CalendarIcon';
import {
  formatLocalDate,
  formatLocalDateStringForDisplay,
  parseLocalDate,
} from '@/shared/utils/dateUtils';

interface DateFieldInputProps extends React.ComponentPropsWithRef<'button'> {
  value: string;
  className?: string;
}

function DateFieldInput({ value, className, ref, ...props }: DateFieldInputProps) {
  return (
    <button
      ref={ref}
      type="button"
      className={clsx(
        'group w-38 h-full flex items-center justify-between text-center px-0 py-0 bg-transparent text-sm',
        'cursor-pointer',
        className,
      )}
      {...props}
    >
      <span className={clsx(!value && 'text-gray-500')}>{value || 'Выберите дату'}</span>
      <span className="text-gray-500 transition-colors group-hover:text-primary-500 group-focus:text-primary-500 group-focus-visible:text-primary-500">
        <CalendarIcon color="currentColor" />
      </span>
    </button>
  );
}

interface Props {
  value: string;
  onChange: (value: string) => void | Promise<void>;
  minDate?: string;
  maxDate?: string;
  containerClassName?: string;
  inputClassName?: string;
}

export default function ExternalCostsDateField({
  value,
  onChange,
  minDate,
  maxDate,
  containerClassName,
  inputClassName,
}: Props) {
  const selected = value ? parseLocalDate(value) : null;
  const safeSelected = selected && !Number.isNaN(selected.getTime()) ? selected : null;
  const minSelectableDate = minDate ? parseLocalDate(minDate) : null;
  const maxSelectableDate = maxDate ? parseLocalDate(maxDate) : null;
  const [isOpen, setIsOpen] = useState(false);

  const handleOpen = useCallback(() => setIsOpen(true), []);
  const handleClose = useCallback(() => setIsOpen(false), []);

  const handleChange = useCallback(
    (date: Date | null) => {
      if (!date) return;
      void Promise.resolve(onChange(formatLocalDate(date))).then(() => {
        setIsOpen(false);
      });
    },
    [onChange],
  );

  return (
    <div
      className={clsx(
        'w-full h-full flex items-center justify-center text-center',
        containerClassName,
      )}
    >
      <DatePicker
        selected={safeSelected}
        onChange={handleChange}
        open={isOpen}
        onInputClick={handleOpen}
        onClickOutside={handleClose}
        onCalendarClose={handleClose}
        minDate={minSelectableDate ?? undefined}
        maxDate={maxSelectableDate ?? undefined}
        dateFormat="dd.MM.yyyy"
        locale={ru}
        showPopperArrow={false}
        popperPlacement="bottom-start"
        portalId="external-costs-datepicker-portal"
        popperProps={{ strategy: 'fixed' }}
        popperClassName="external-costs-date-popper"
        wrapperClassName="react-datepicker--input-h-full w-full"
        customInput={
          <DateFieldInput
            value={formatLocalDateStringForDisplay(value)}
            className={inputClassName}
          />
        }
      />
    </div>
  );
}

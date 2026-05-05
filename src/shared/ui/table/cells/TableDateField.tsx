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
  readonly?: boolean;
  className?: string;
}

function DateFieldInput({ value, readonly, className, ref, ...props }: DateFieldInputProps) {
  return (
    <button
      ref={ref}
      type="button"
      className={clsx(
        'group w-38 h-full flex items-center justify-between text-center px-0 py-0 bg-transparent text-sm',
        !readonly && 'cursor-pointer',
        className,
      )}
      {...props}
    >
      <span className={clsx(!value && 'text-gray-500')}>{value || 'Выберите дату'}</span>
      <span
        className={clsx(
          'text-gray-500 transition-colors',
          !readonly &&
            'group-hover:text-primary-500 group-focus:text-primary-500 group-focus-visible:text-primary-500',
        )}
      >
        <CalendarIcon color="currentColor" />
      </span>
    </button>
  );
}

export interface TableDateFieldProps {
  value: string;
  readOnly?: boolean;
  error?: boolean;
  onChange?: (value: string) => void | Promise<void>;
  minDate?: string;
  maxDate?: string;
  containerClassName?: string;
  inputClassName?: string;
  portalId?: string;
  popperClassName?: string;
}

export default function TableDateField({
  value,
  readOnly,
  error,
  onChange,
  minDate,
  maxDate,
  containerClassName,
  inputClassName,
  portalId = 'table-date-field-portal',
  popperClassName = 'table-date-field-popper',
}: TableDateFieldProps) {
  const selected = value ? parseLocalDate(value) : null;
  const safeSelected = selected && !Number.isNaN(selected.getTime()) ? selected : null;
  const minSelectableDate = minDate ? parseLocalDate(minDate) : null;
  const maxSelectableDate = maxDate ? parseLocalDate(maxDate) : null;
  const [isOpen, setIsOpen] = useState(false);

  const handleOpen = useCallback(() => !readOnly && setIsOpen(true), [readOnly]);
  const handleClose = useCallback(() => setIsOpen(false), []);

  const handleChange = useCallback(
    (date: Date | null) => {
      if (!date || readOnly || !onChange) return;
      void Promise.resolve(onChange(formatLocalDate(date))).then(() => {
        setIsOpen(false);
      });
    },
    [onChange, readOnly],
  );

  return (
    <div
      className={clsx(
        'w-full h-full flex items-center justify-center text-center',
        containerClassName,
        error && 'border-red-500 focus-within:border-red-500 focus-within:ring-red-500/20',
      )}
    >
      <DatePicker
        readOnly={readOnly}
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
        portalId={portalId}
        popperProps={{ strategy: 'fixed' }}
        popperClassName={popperClassName}
        wrapperClassName="react-datepicker--input-h-full w-full"
        customInput={
          <DateFieldInput
            value={formatLocalDateStringForDisplay(value)}
            readonly={readOnly}
            className={inputClassName}
          />
        }
      />
    </div>
  );
}

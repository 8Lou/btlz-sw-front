'use client';

import { useMemo } from 'react';
import DatePicker from '@/shared/ui/date-picker';
import { ru } from 'date-fns/locale/ru';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import { MonthPickerButton } from './MonthPickerButton';
import {
  formatDateToRu,
  getMonthLabel,
  getSelectedDate,
  getThirtyDayDataWindowStartDate,
} from '@/shared/utils/dateUtils';
import clsx from 'clsx';

const TOOLTIP_BG_COLOR = 'var(--color-warning-light)';
const TOOLTIP_HEIGHT = 32;

interface MonthPickerProps {
  month: number;
  year: number;
  onMonthChange: (date: Date | null) => void;
}

export default function MonthPicker({ month, year, onMonthChange }: MonthPickerProps) {
  const currentMonth = useMemo(() => month || new Date().getMonth() + 1, [month]);
  const currentYear = useMemo(() => year ?? new Date().getFullYear(), [year]);
  const monthLabel = useMemo(() => getMonthLabel(currentMonth), [currentMonth]);

  const dateFromLabel = useMemo(() => {
    const start = getThirtyDayDataWindowStartDate(currentMonth, currentYear);
    return formatDateToRu(start);
  }, [currentMonth, currentYear]);

  const selectedDate = useMemo(
    () => getSelectedDate(currentMonth, currentYear),
    [currentMonth, currentYear],
  );

  return (
    <InfoTooltip
      text={`Данные за предыдущие 30Д от: ${dateFromLabel}`}
      position="right"
      persistentlyVisible
      height={TOOLTIP_HEIGHT}
      backgroundColor={TOOLTIP_BG_COLOR}
      hasShadow={false}
      className="flex items-center min-w-fit"
    >
      <DatePicker
        selected={selectedDate}
        onChange={onMonthChange}
        showMonthYearPicker
        dateFormat="MMMM yyyy"
        locale={ru}
        popperClassName="month-picker-container !z-50"
        renderMonthContent={(monthIndex, _, longMonth) => {
          const isSelected = selectedDate && selectedDate.getMonth() === monthIndex;
          return (
            <div
              className={clsx(
                'flex items-center justify-center w-[calc(100%-16px)] mx-2 py-1.5 text-sm transition-colors cursor-pointer rounded-lg',
                isSelected ? 'text-primary-active' : 'text-gray-900 hover:bg-primary-500/20',
              )}
            >
              <span className="capitalize">{longMonth}</span>
            </div>
          );
        }}
        popperPlacement="bottom-start"
        showPopperArrow={false}
        customInput={<MonthPickerButton displayValue={monthLabel} />}
      />
    </InfoTooltip>
  );
}

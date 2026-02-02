'use client';

import { useMemo } from 'react';
import DatePicker from '@/shared/ui/date-picker';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import { MonthPickerButton } from './MonthPickerButton';
import { formatDateToRu, getFirstDayOfMonth, getMonthLabel, getSelectedDate } from '@/shared/utils/dateUtils';

const TOOLTIP_BG_COLOR = '#FFF8DD';
const TOOLTIP_HEIGHT = 32;

interface MonthPickerProps {
  month: number;
  onMonthChange: (date: Date | null) => void;
}

export default function MonthPicker({ month, onMonthChange }: MonthPickerProps) {
  const currentMonth = useMemo(() => month || new Date().getMonth() + 1, [month]);
  const monthLabel = useMemo(() => getMonthLabel(currentMonth), [currentMonth]);

  const dateFromLabel = useMemo(() => {
    const firstDay = getFirstDayOfMonth(currentMonth);
    return formatDateToRu(firstDay);
  }, [currentMonth]);

  const selectedDate = useMemo(() => getSelectedDate(currentMonth), [currentMonth]);

  return (
    <InfoTooltip
      text={`Данные за предыдущие 30Д от: ${dateFromLabel}`}
      position="right"
      persistentlyVisible
      height={TOOLTIP_HEIGHT}
      backgroundColor={TOOLTIP_BG_COLOR}
      className="flex items-center min-w-fit"
    >
      <DatePicker
        selected={selectedDate}
        onChange={onMonthChange}
        showMonthYearPicker
        dateFormat="MMMM yyyy"
        popperPlacement="bottom-start"
        showPopperArrow={false}
        popperClassName="monthly-planning-datepicker-popper"
        customInput={<MonthPickerButton displayValue={monthLabel} />}
        locale="ru"
      />
    </InfoTooltip>
  );
}

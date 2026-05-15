'use client';

import { ru } from 'date-fns/locale/ru';
import ReactDatePicker, { DatePickerProps, registerLocale } from 'react-datepicker';

if (typeof window !== 'undefined') {
  registerLocale('ru', ru);
}

import 'react-datepicker/dist/react-datepicker.css';
import './DatePicker.scss';

const DatePicker = (props: DatePickerProps) => {
  const { locale = 'ru', calendarClassName = 'react-datepicker--default', ...rest } = props;

  return <ReactDatePicker locale={locale} calendarClassName={calendarClassName} {...rest} />;
};

export default DatePicker;

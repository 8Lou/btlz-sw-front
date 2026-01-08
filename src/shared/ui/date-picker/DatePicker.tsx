import { ru } from 'date-fns/locale/ru';
import ReactDatePicker, { DatePickerProps, registerLocale } from 'react-datepicker';

registerLocale('ru', ru);

import 'react-datepicker/dist/react-datepicker.module.css';
import './DatePicker.module.scss';

const DatePicker = (props: DatePickerProps) => {
  const { locale = 'ru', calendarClassName = 'react-datepicker--default', ...rest } = props;

  return <ReactDatePicker locale={locale} calendarClassName={calendarClassName} {...rest} />;
};

export default DatePicker;

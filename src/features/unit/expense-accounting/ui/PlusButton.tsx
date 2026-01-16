import DatePicker from '@/shared/ui/date-picker';
import clsx from 'clsx';
import { isSameDay } from 'date-fns';
import { PlusCircleIcon } from '@/icons';

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  onDate: (date: Date) => void;
  warnDates: Date[];
};

function Button(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { className, ...rest } = props;

  return (
    <button
      className={clsx(
        'min-w-11 w-11 h-full flex items-center justify-center bg-[#762ADA0F] border-2 border-dashed rounded-md border-[#0E84E326] cursor-pointer',
        className,
      )}
      {...rest}
    >
      <PlusCircleIcon color="#762ADA33" width={20} height={20} />
    </button>
  );
}

export default function PlusButton(props: Props) {
  const { onDate, warnDates, ...rest } = props;

  const isWarnDate = (date: Date): boolean => {
    return warnDates.some((restrictDate) => isSameDay(restrictDate, date));
  };

  const getDayClassName = (date: Date): string => {
    return isWarnDate(date) ? 'react-datepicker__day--warn' : '';
  };

  function handleDate(date: Date | null) {
    if (date) {
      if (isWarnDate(date)) {
        if (confirm('Эта дата уже есть. Перезаписать?')) {
          onDate(date);
        } else {
          return;
        }
      }

      onDate(date);
    }
  }

  return (
    <div>
      <DatePicker
        onChange={handleDate}
        wrapperClassName="react-datepicker--input-h-full"
        customInput={<Button {...rest} />}
        popperPlacement="right-start"
        showPopperArrow={false}
        dayClassName={getDayClassName}
      />
    </div>
  );
}

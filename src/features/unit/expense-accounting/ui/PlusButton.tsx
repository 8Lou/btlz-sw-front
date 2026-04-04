import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import { PlusCircleIcon } from '@/icons';
import DatePicker from '@/shared/ui/date-picker';
import clsx from 'clsx';
import { isSameDay } from 'date-fns';

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  onDate: (date: Date) => void;
  occupiedDates: Date[];
};

function Button(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { className, disabled, ...rest } = props;

  return (
    <button
      {...rest}
      className={clsx(
        'min-w-11 w-11 h-full flex items-center justify-center bg-primary-500/5 border-2 border-dashed rounded-md border-[#0E84E326]',
        disabled && 'cursor-pointer',
        className,
      )}
      disabled={disabled}
      type="button"
      data-testid="plus-button"
    >
      <PlusCircleIcon color="var(--color-primary-300)" width={20} height={20} />
    </button>
  );
}

export default function PlusButton(props: Props) {
  const toast = useToast();
  const { onDate, occupiedDates, disabled, ...rest } = props;

  const isOccupiedDate = (date: Date): boolean => {
    return occupiedDates.some((restrictDate) => isSameDay(restrictDate, date));
  };

  const getDayClassName = (date: Date): string => {
    return isOccupiedDate(date) ? 'react-datepicker__day--warn' : '';
  };

  function handleDate(date: Date | null) {
    if (date) {
      if (isOccupiedDate(date)) {
        // TODO: Бэк пока не поддерживает перезапись
        toast.showToast('Эта дата уже записана, редактирование невозможно.', ToastType.Warning);
        return;
      }

      onDate(date);
    }
  }

  return (
    <div data-testid="plus-button-container">
      <DatePicker
        onChange={handleDate}
        wrapperClassName="react-datepicker--input-h-full"
        customInput={<Button {...rest} />}
        popperPlacement="right-start"
        showPopperArrow={false}
        dayClassName={getDayClassName}
        data-testid="plus-button-datepicker"
        disabled={disabled}
        minDate={new Date('2025-01-01')}
      />
    </div>
  );
}

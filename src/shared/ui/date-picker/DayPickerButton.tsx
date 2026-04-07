import clsx from 'clsx';
import { CalendarIcon } from '@/public/images/icons/CalendarIcon';

interface DayPickerButtonProps {
  value?: string;
  onClick?: () => void;
  className?: string;
  placeholder?: string;
}

export const DayPickerButton = ({
  value,
  onClick,
  className,
  placeholder = 'дд.мм.гггг',
}: DayPickerButtonProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        'flex items-center justify-between gap-2 shrink-0',
        'h-8 px-2.5 w-43.5',
        'rounded-md border border-gray-300',
        'bg-white text-sm text-nowrap',
        'hover:bg-bg-hover transition-colors',
        value ? 'text-text-primary' : 'text-gray-500',
        className,
      )}
    >
      Дата с<span>{value || placeholder}</span>
      <CalendarIcon width={13} height={14} />
    </button>
  );
};

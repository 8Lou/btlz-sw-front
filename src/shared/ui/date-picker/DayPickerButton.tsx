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
        'group cursor-pointer flex items-center justify-between shrink-0',
        'h-10 px-4 w-50',
        'rounded-md border-1 border-gray-500',
        'bg-white text-md font-normal text-nowrap',
        'hover:bg-bg-hover transition-colors',
        value ? 'text-text-primary' : 'text-gray-500',
        className,
      )}
    >
      <div>
        Дата с <span className="ml-2">{value || placeholder}</span>
      </div>
      <span className="text-gray-500 transition-colors group-hover:text-[#762ADA]">
        <CalendarIcon width={16} height={16} color="currentColor" />
      </span>
    </button>
  );
};

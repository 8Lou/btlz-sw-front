import clsx from 'clsx';
import { LucideChevronUp } from '@/icons';

type Props = React.ButtonHTMLAttributes<HTMLButtonElement>;

export default function CloseButton(props: Props) {
  const { className, ...rest } = props;

  return (
    <button
      className={clsx(
        'w-9 h-8 flex items-center justify-center bg-white border rounded-md border-gray-300 cursor-pointer',
        className,
      )}
      {...rest}
    >
      <LucideChevronUp width={14} height={14} />
    </button>
  );
}

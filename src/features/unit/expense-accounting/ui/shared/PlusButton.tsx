import clsx from 'clsx';
import { PlusCircleIcon } from 'lucide-react';

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {}

export default function PlusButton(props: Props) {
  const { className, ...rest } = props;

  return (
    <button
      className={clsx(
        'min-w-11 w-11 h-full flex items-center justify-center bg-[#762ADA0F] border-2 border-dashed rounded-md border-[#0E84E326] cursor-pointer',
        className,
      )}
      {...rest}
    >
      <PlusCircleIcon color="#762ADA33" size={20} />
    </button>
  );
}

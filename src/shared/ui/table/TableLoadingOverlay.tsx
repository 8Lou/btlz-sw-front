import clsx from 'clsx';
import Spinner from '@/shared/ui/spinner/Spinner';

interface Props extends React.ComponentProps<typeof Spinner> {
  containerClassName?: string;
}

export default function TableLoadingOverlay({ containerClassName, ...spinnerProps }: Props) {
  return (
    <div
      className={clsx(
        'absolute inset-0 z-10 flex items-center justify-center bg-white/55 backdrop-blur-[1px]',
        containerClassName,
      )}
    >
      <Spinner size={120} {...spinnerProps} />
    </div>
  );
}

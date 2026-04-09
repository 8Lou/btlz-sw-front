import clsx from 'clsx';

export const PercentSign = ({ className }: { className?: string }) => (
  <span
    className={clsx('w-3 flex-shrink-0 text-xs text-gray-500 opacity-70 text-center', className)}
  >
    %
  </span>
);

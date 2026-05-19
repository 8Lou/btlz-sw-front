import clsx from 'clsx';
import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  className?: string;
}

export const ButtonList = ({ children, className }: Props) => (
  <div className={clsx('flex justify-end gap-2', className)}>{children}</div>
);

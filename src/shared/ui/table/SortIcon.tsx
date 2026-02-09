import { IconProps } from '@/shared/types/types';
import clsx from 'clsx';

interface SortIconProps extends IconProps {
  sortState?: 'none' | 'asc' | 'desc';
  primaryColor?: string;
  onClick?: () => void;
}

const nonePath = 'M2.84922 4.19995H10.8492 M4.24922 6.99995H9.7492 M5.94922 9.79995H8.04922';
const ascPath = 'M2.44922 4.19995H11.5492 M3.84922 6.99995H10.1492 M5.94922 9.79995H8.04922';
const descPath = 'M5.84922 4.19995H7.9492 M3.84922 6.99995H10.1492 M2.94922 9.79995H11.04922';

const SortIcon = ({
  color = '#99A1B7',
  width = 14,
  height = 14,
  sortState = 'none',
  primaryColor = 'var(--color-primary-500)',
  className,
  onClick,
}: SortIconProps & { className?: string }) => {
  const strokeColor = sortState === 'none' ? color : primaryColor;
  const currentPath = sortState === 'desc' ? descPath : sortState === 'asc' ? ascPath : nonePath;

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 14 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={clsx('transition-colors duration-300', className)}
      onClick={onClick}
    >
      <path
        d={currentPath}
        stroke={strokeColor}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={clsx('transition-all duration-500 ease-out')}
      />
    </svg>
  );
};

export default SortIcon;

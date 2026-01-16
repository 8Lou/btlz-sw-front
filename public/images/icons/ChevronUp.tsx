import { IconProps } from '@/shared/types/types';

const ChevronUpIcon = ({
  size,
  width = 24,
  height = 24,
  color = '#000000',
  className = '',
}: IconProps) => (
  <svg
    width={size ?? width}
    height={size ?? height}
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      fill-rule="evenodd"
      clip-rule="evenodd"
      d="M2.95231 16.1664C2.48666 15.7177 2.48595 14.9896 2.95074 14.54L10.8852 6.86569C11.35 6.41614 12.1042 6.41541 12.5699 6.86406L20.0775 14.0976C20.5431 14.5462 20.5438 15.2744 20.0791 15.7239C19.6143 16.1735 18.86 16.1742 18.3943 15.7255L11.7299 9.30439L4.63703 16.1647C4.17224 16.6143 3.41797 16.615 2.95231 16.1664Z"
      fill={color}
    />
  </svg>
);

export default ChevronUpIcon;

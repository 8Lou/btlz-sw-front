import { IconProps } from '@/shared/types/types';

const UploadFileIcon = ({
  width = 14,
  height = 15,
  color = '#99A1B7',
  className = '',
}: IconProps) => (
  <svg
    width={width}
    height={height}
    viewBox="0 0 14 15"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden
  >
    <path
      d="M0.5 9.69739L0.5 12.4768C0.5 12.898 0.665937 13.302 0.961307 13.5999C1.25668 13.8977 1.65728 14.065 2.075 14.065H11.525C11.9427 14.065 12.3433 13.8977 12.6387 13.5999C12.9341 13.302 13.1 12.898 13.1 12.4768V9.69739M6.80088 0.5V9.5M3.20088 6.06114L6.80088 9.5L10.4009 6.06114"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default UploadFileIcon;

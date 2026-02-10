import SpinnerGap from '@/icons/SpinnerGap';
import styles from './Spinner.module.scss'

interface SpinnerProps {
  size?: number | string;
  color?: string;
  className?: string;
}

export default function Spinner({ size = 24, color = 'currentColor', className = '' }: SpinnerProps) {
  return (
    <div className={`${styles.container} ${className}`}>
      <SpinnerGap width={size} height={size} color={color} className={styles.spin} />
    </div>
  );
}

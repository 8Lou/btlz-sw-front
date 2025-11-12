import SpinnerGap from '@/public/images/icons/SpinnerGap';
import styles from './Spinner.module.scss'

interface SpinnerProps {
  size?: string;
  color?: string;
}

export default function Spinner({ size, color }: SpinnerProps) {
  return (
    <div className={styles.container}>
      <SpinnerGap width={size} height={size} color={color} className={styles.spin} />
    </div>
  );
}

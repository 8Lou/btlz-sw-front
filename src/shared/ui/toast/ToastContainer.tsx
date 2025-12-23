import { AnimatePresence, motion } from 'framer-motion';
import styles from './toastStyles.module.scss';
import AlertCircle from '../../../../public/images/icons/AlertCircle';
import AcceptIcon from '../../../../public/images/icons/AcceptIcon';
import { ToastType } from '@/contexts/ToastContext/types';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
  isShortVariant?: boolean;
}

interface ToastContainerProps {
  toasts: Toast[];
  position?: {
    top?: number;
    left?: number;
    width?: number;
  };
}

export default function ToastContainer({
  toasts,
  position = {},
}: ToastContainerProps) {
  const isShortVariant = toasts.some((t) => t.isShortVariant === true);
  
  if (toasts.length === 0) {
    return null;
  }
  
  return (
    <div
      style={isShortVariant ? { 
        ...position,
        maxWidth: position.width ? `${position.width}px` : '100%'
      } : {}}
      className={`${isShortVariant ? styles.loginNote : styles.fixedNote}`}
    >
      <AnimatePresence>
        {toasts.map(({ id, message, type }) => {
          return (
            <motion.div
              className={`${styles.toast} ${styles[type]}`}
              key={id}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              transition={{ duration: 0.3 }}
            >
              <div className={styles.icon}>
                {type === 'warning' || type === 'error' ? <AlertCircle /> : null}
                {type === 'access' ? <AcceptIcon /> : null}
              </div>
              <div className={`${styles.message}`}>{message}</div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

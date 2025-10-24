'use client';
import {
  createContext,
  Dispatch,
  ReactNode,
  SetStateAction,
  useContext,
  useMemo,
  useState,
  useEffect,
} from 'react';
import { usePathname } from 'next/navigation';
import ToastContainer from '@/shared/ui/toast/ToastContainer';
import { ToastType } from '@/contexts/ToastContext/types';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextProps {
  showToast: (message: string, type?: ToastType) => void;
  loginWpEl?: ReactNode;
  setLoginWpEl?: Dispatch<SetStateAction<HTMLDivElement | null>>;
  hasActiveToasts: boolean;
}

const ToastContext = createContext<ToastContextProps | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('toastContext must be used within ToastProvider');
  return context;
};

const authPathNames = ['login', 'register', 'forgot-password', 'welcome'];

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [loginWpEl, setLoginWpEl] = useState<HTMLDivElement | null>(null);
  const [fixedPosition, setFixedPosition] = useState<{top: number, left: number, width: number} | null>(null);
  const pathname = usePathname();
  const showToast = (message: string, type: ToastType = ToastType.Access) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };
  const isAuthRoute = useMemo(() => {
    return authPathNames.includes(pathname.replace('/', ''));
  }, [pathname]);


  useEffect(() => {
    if (loginWpEl && !fixedPosition) {
      const updatePosition = () => {
        if (loginWpEl) {
          const coors = loginWpEl.getBoundingClientRect();
          setFixedPosition({
            top: coors.top,
            left: coors.left,
            width: coors.width
          });
        }
      };

      // Небольшая задержка для надежности
      setTimeout(updatePosition, 50);
    }
  }, [loginWpEl, fixedPosition]);

  // Дополнительное обновление позиции при изменении loginWpEl
  useEffect(() => {
    if (loginWpEl && fixedPosition) {
      const updatePosition = () => {
        if (loginWpEl) {
          const coors = loginWpEl.getBoundingClientRect();
          setFixedPosition({
            top: coors.top,
            left: coors.left,
            width: coors.width
          });
        }
      };

      setTimeout(updatePosition, 100);
    }
  }, [loginWpEl]);

  // Сбрасываем позицию при смене маршрута
  useEffect(() => {
    setFixedPosition(null);
  }, [pathname]);

  const loginWpStyles = fixedPosition || {};

  return (
    <ToastContext.Provider value={{ showToast, setLoginWpEl, hasActiveToasts: toasts.length > 0 }}>
      {children}
      <ToastContainer toasts={toasts} isAuthRoute={isAuthRoute} position={loginWpStyles} />
    </ToastContext.Provider>
  );
};

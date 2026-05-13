'use client';

import {
  createContext,
  Dispatch,
  ReactNode,
  SetStateAction,
  useContext,
  useState,
  useEffect,
  useMemo,
} from 'react';
import { usePathname } from 'next/navigation';
import ToastContainer from '@/shared/ui/toast/ToastContainer';
import { ToastType } from '@/contexts/ToastContext/types';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
  isShortVariant?: boolean;
}

interface ToastContextProps {
  showToast: (message: string, type?: ToastType, isShortVariant?: boolean) => void;
  loginWpEl?: ReactNode;
  setLoginWpEl?: Dispatch<SetStateAction<HTMLDivElement | null>>;
  hasActiveToasts: boolean;
  toasts: Toast[];
}

const ToastContext = createContext<ToastContextProps | undefined>(undefined);

interface UseToastOptions {
  isShortVariant?: boolean;
}

export const useToast = (options?: UseToastOptions) => {
  const context = useContext(ToastContext);

  if (!context) throw new Error('toastContext must be used within ToastProvider');

  const defaultIsShortVariant = options?.isShortVariant ?? false;

  const showToastWithVariant = (message: string, type?: ToastType) => {
    context.showToast(message, type, defaultIsShortVariant);
  };

  return {
    ...context,
    showToast: showToastWithVariant,
  };
};

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [loginWpEl, setLoginWpEl] = useState<HTMLDivElement | null>(null);
  const [fixedPosition, setFixedPosition] = useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);
  const pathname = usePathname();
  const showToast = (
    message: string,
    type: ToastType = ToastType.Access,
    isShortVariant: boolean = false,
  ) => {
    const id = crypto.randomUUID();

    setToasts((prev) => [...prev, { id, message, type, isShortVariant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  useEffect(() => {
    if (loginWpEl && !fixedPosition) {
      const updatePosition = () => {
        if (loginWpEl) {
          const coors = loginWpEl.getBoundingClientRect();

          setFixedPosition({
            top: coors.top,
            left: coors.left,
            width: coors.width,
          });
        }
      };

      setTimeout(updatePosition, 50);
    }
  }, [loginWpEl, fixedPosition]);

  useEffect(() => {
    if (loginWpEl && fixedPosition) {
      const updatePosition = () => {
        if (loginWpEl) {
          const coors = loginWpEl.getBoundingClientRect();

          setFixedPosition({
            top: coors.top,
            left: coors.left,
            width: coors.width,
          });
        }
      };

      setTimeout(updatePosition, 100);
    }
  }, [loginWpEl]);

  useEffect(() => {
    setFixedPosition(null);
  }, [pathname]);

  const loginWpStyles = fixedPosition || {};

  const isLoginPage = pathname === '/login' || pathname === '/register';

  const mainToasts = useMemo(() => {
    if (isLoginPage && loginWpEl) {
      return toasts;
    }

    return toasts.filter((t) => t.isShortVariant !== true);
  }, [toasts, loginWpEl, isLoginPage, pathname]);

  const shouldRenderMainContainer = mainToasts.length > 0;

  return (
    <ToastContext.Provider
      value={{ showToast, setLoginWpEl, hasActiveToasts: toasts.length > 0, toasts }}
    >
      {children}
      {shouldRenderMainContainer && <ToastContainer toasts={mainToasts} position={loginWpStyles} />}
    </ToastContext.Provider>
  );
};

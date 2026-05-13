'use client';

import { useCallback, useEffect, useRef } from 'react';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';

const DEFAULT_ERROR_MESSAGE = 'Не удалось выполнить запрос';

export function useRequestErrorToast() {
  const { showToast } = useToast();
  const showToastRef = useRef(showToast);

  useEffect(() => {
    showToastRef.current = showToast;
  }, [showToast]);

  return useCallback((error: unknown, fallbackMessage: string = DEFAULT_ERROR_MESSAGE) => {
    console.error(error);
    const message = error instanceof Error ? error.message : fallbackMessage;

    showToastRef.current(message, ToastType.Error);
  }, []);
}

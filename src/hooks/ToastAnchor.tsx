'use client';

import { useEffect, useRef } from 'react';
import { useToast } from '@/contexts/ToastContext/ToastContext';

export default function ToastAnchor() {
  const loginToastWpRef = useRef<HTMLDivElement>(null);
  const { setLoginWpEl, hasActiveToasts } = useToast();

  useEffect(() => {
    if (loginToastWpRef.current && setLoginWpEl) {
      setLoginWpEl(loginToastWpRef.current);
    }
  }, [setLoginWpEl]);

  useEffect(() => {
    const handleResize = () => {
      if (loginToastWpRef.current && setLoginWpEl) {
        setLoginWpEl(loginToastWpRef.current);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [setLoginWpEl]);

  return (
    <div
      ref={loginToastWpRef}
      id="login-toast-wp"
      style={{ 
        height: hasActiveToasts ? 41 : 0, 
        overflow: 'hidden',
        width: '100%',
        maxWidth: '100%',
        position: 'relative'
      }}
    />
  );
}

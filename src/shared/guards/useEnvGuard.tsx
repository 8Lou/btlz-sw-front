'use client'
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { ENABLED_PAGES } from './enabledPages';
import { routes } from '@/routes/routes';

export const useEnvGuard = (page: keyof typeof ENABLED_PAGES) => {
  const router = useRouter();

  useEffect(() => {
    if (!ENABLED_PAGES[page]) {
      router.replace(routes.HOME);
    }
  }, [page, router]);
};

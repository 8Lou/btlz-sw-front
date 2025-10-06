'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { routes } from '@/routes/routes';

export default function Home() {
  const { isAuth, isLoading, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (isAuth && user) {
        const workspaceId = String(user.workspaceIds?.[0]);
        
        if (user.hasCabinets) {
          router.push(routes.SPACE_SETTINGS(workspaceId));
        } else {
          router.push(routes.WELCOME);
        }
      } else {
        router.push(routes.LOGIN);
      }
    }
  }, [isAuth, isLoading, user, router]);
  
  return null;
}

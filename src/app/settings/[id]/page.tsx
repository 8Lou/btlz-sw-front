'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { routes } from '@/routes/routes';
import SettingsPageContent from '@/app/settings/components/SettingsPageContent/SettingsPageContent';

export default function SettingsPage() {
  const params = useParams();
  const router = useRouter();
  const workspaceId = params?.id as string | undefined;

  useEffect(() => {
    if (workspaceId) {
      router.replace(routes.SETTINGS_TAB(workspaceId, 'profile'));
    }
  }, [workspaceId, router]);

  return <SettingsPageContent workspaceId={workspaceId} initialTab="profile" />;
}
'use client';

import { Suspense } from 'react';
import { useParams } from 'next/navigation';
import SettingsPageContent from '@/app/settings/components/SettingsPageContent/SettingsPageContent';
import Spinner from '@/shared/ui/spinner/Spinner';

export default function SettingsPage() {
  const params = useParams();
  const workspaceId = params?.id as string | undefined;

  return (
    <Suspense fallback={<Spinner />}>
      <SettingsPageContent workspaceId={workspaceId} />
    </Suspense>
  );
}

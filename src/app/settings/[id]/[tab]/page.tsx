'use client';

import { useParams } from 'next/navigation';
import SettingsPageContent from '@/app/settings/components/SettingsPageContent/SettingsPageContent';

export default function SettingsTabPage() {
  const params = useParams();
  const workspaceId = params?.id as string | undefined;
  const tab = params?.tab as string | undefined;

  return <SettingsPageContent workspaceId={workspaceId} initialTab={tab} />;
}

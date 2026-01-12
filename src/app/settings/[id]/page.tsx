'use client';

import { useParams } from 'next/navigation';
import SettingsPageContent from '@/app/settings/components/SettingsPageContent/SettingsPageContent';

export default function SettingsPage() {
  const params = useParams();
  const workspaceId = params?.id as string | undefined;

  return <SettingsPageContent workspaceId={workspaceId} />;
}
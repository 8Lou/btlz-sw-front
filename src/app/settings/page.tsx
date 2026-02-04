'use client';

import { Suspense } from 'react';
import SettingsPageContent from '@/app/settings/components/SettingsPageContent/SettingsPageContent';
import Spinner from '@/shared/ui/spinner/Spinner';

export default function SettingsPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <SettingsPageContent />
    </Suspense>
  );
}


'use client';

import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { TariffsFeatureGuard } from '@/features/feature-flags';
import { workspaceTariffPaywallUrl } from '@/routes/routes';
import Spinner from '@/shared/ui/spinner/Spinner';

const ProfileTariffRedirectInner = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const wid = searchParams.get('wid');

  useEffect(() => {
    if (!wid) {
      router.replace('/');

      return;
    }

    router.replace(workspaceTariffPaywallUrl(wid));
  }, [router, wid]);

  return <Spinner />;
};

const ProfileTariffPageInner = () => {
  const searchParams = useSearchParams();
  const wid = searchParams.get('wid') ?? undefined;

  return (
    <TariffsFeatureGuard workspaceId={wid}>
      <ProfileTariffRedirectInner />
    </TariffsFeatureGuard>
  );
};

export default function ProfileTariffPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <ProfileTariffPageInner />
    </Suspense>
  );
}

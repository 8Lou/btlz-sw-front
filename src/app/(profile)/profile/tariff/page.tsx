'use client';

import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { workspaceTariffPaywallUrl } from '@/routes/routes';
import Spinner from '@/shared/ui/spinner/Spinner';

const ProfileTariffRedirectInner = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const wid = searchParams.get('wid');

    if (!wid) {
      router.replace('/');

      return;
    }

    router.replace(workspaceTariffPaywallUrl(wid));
  }, [router, searchParams]);

  return <Spinner />;
};

export default function ProfileTariffPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <ProfileTariffRedirectInner />
    </Suspense>
  );
}

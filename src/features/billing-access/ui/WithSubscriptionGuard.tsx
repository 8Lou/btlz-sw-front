'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, type ComponentType, type FC, type ReactNode } from 'react';
import { useHasActiveSubscription } from '@/entities/billing-cabinet';
import {
  useBillingApiMockEnabled,
  useFeatureFlagStore,
  useTariffsEnabled,
} from '@/features/feature-flags';
import { profileTariffEntryUrl } from '@/routes/routes';
import Spinner from '@/shared/ui/spinner/Spinner';

export function withSubscriptionGuard<P extends { children?: ReactNode }>(
  Component: ComponentType<P>,
): FC<P> {
  const Wrapped = (props: P) => {
    const params = useParams();
    const workspaceId = params?.id as string | undefined;
    const router = useRouter();
    const isFlagsLoaded = useFeatureFlagStore((s) => s.isLoaded);
    const tariffsEnabled = useTariffsEnabled(workspaceId);
    const billingMockEnabled = useBillingApiMockEnabled();
    const checkSubscription = isFlagsLoaded && tariffsEnabled && !billingMockEnabled;
    const { data, isPending, isError } = useHasActiveSubscription(
      checkSubscription ? workspaceId : undefined,
    );

    const isAccessDenied = checkSubscription && (isError || !data?.hasAny);
    const shouldBlock =
      !isFlagsLoaded || (checkSubscription && (!workspaceId || isPending || isAccessDenied));

    useEffect(() => {
      if (!checkSubscription || !workspaceId || isPending) return;

      if (isAccessDenied) {
        router.replace(profileTariffEntryUrl(workspaceId));
      }
    }, [checkSubscription, workspaceId, isPending, isAccessDenied, router]);

    if (shouldBlock) {
      return <Spinner />;
    }

    return <Component {...props} />;
  };

  const name = Component.displayName ?? Component.name ?? 'Component';

  Wrapped.displayName = `WithSubscriptionGuard(${name})`;

  return Wrapped;
}

'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, type ComponentType, type FC, type ReactNode } from 'react';
import { useHasActiveSubscription } from '@/entities/billing-cabinet';
import { profileTariffEntryUrl } from '@/routes/routes';
import { USE_BILLING_API_MOCK } from '@/shared/config/billing';
import Spinner from '@/shared/ui/spinner/Spinner';

export function withSubscriptionGuard<P extends { children?: ReactNode }>(
  Component: ComponentType<P>,
): FC<P> {
  const Wrapped = (props: P) => {
    const params = useParams();
    const workspaceId = params?.id as string | undefined;
    const router = useRouter();
    const { data, isPending, isError } = useHasActiveSubscription(workspaceId);

    useEffect(() => {
      if (!USE_BILLING_API_MOCK || !workspaceId || isPending) return;

      if (isError || !data?.hasAny) {
        router.replace(profileTariffEntryUrl(workspaceId));
      }
    }, [workspaceId, isPending, isError, data, router]);

    if (!USE_BILLING_API_MOCK) {
      return <Component {...props} />;
    }

    if (!workspaceId || isPending) {
      return <Spinner />;
    }

    if (isError || !data?.hasAny) {
      return <Spinner />;
    }

    return <Component {...props} />;
  };

  const name = Component.displayName ?? Component.name ?? 'Component';

  Wrapped.displayName = `WithSubscriptionGuard(${name})`;

  return Wrapped;
}

'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, type ComponentType, type FC, type ReactNode } from 'react';
import { useHasActiveSubscription } from '@/entities/billing-cabinet';
import { profileTariffEntryUrl } from '@/routes/routes';
import Spinner from '@/shared/ui/spinner/Spinner';

export function withSubscriptionGuard<P extends { children?: ReactNode }>(
  Component: ComponentType<P>,
): FC<P> {
  const Wrapped = (props: P) => {
    const params = useParams();
    const workspaceId = params?.id as string | undefined;
    const router = useRouter();
    const { data, isPending, isError } = useHasActiveSubscription(workspaceId);

    const isAccessDenied = isError || !data?.hasAny;
    const shouldBlock = !workspaceId || isPending || isAccessDenied;

    useEffect(() => {
      if (!workspaceId || isPending) return;

      if (isAccessDenied) {
        router.replace(profileTariffEntryUrl(workspaceId));
      }
    }, [workspaceId, isPending, isAccessDenied, router]);

    if (shouldBlock) {
      return <Spinner />;
    }

    return <Component {...props} />;
  };

  const name = Component.displayName ?? Component.name ?? 'Component';

  Wrapped.displayName = `WithSubscriptionGuard(${name})`;

  return Wrapped;
}

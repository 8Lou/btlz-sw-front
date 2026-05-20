'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, type ComponentType, type FC, type ReactNode } from 'react';
import { useHasActiveSubscription } from '@/entities/billing-cabinet';
import { useTariffsEnabled } from '@/features/feature-flags';
import { profileTariffEntryUrl } from '@/routes/routes';
import Spinner from '@/shared/ui/spinner/Spinner';

export function withSubscriptionGuard<P extends { children?: ReactNode }>(
  Component: ComponentType<P>,
): FC<P> {
  const Wrapped = (props: P) => {
    const params = useParams();
    const workspaceId = params?.id as string | undefined;
    const router = useRouter();
    const workspaceIdNum =
      workspaceId !== undefined && workspaceId !== '' ? Number(workspaceId) : undefined;
    const tariffsEnabled = useTariffsEnabled(
      workspaceIdNum !== undefined && Number.isFinite(workspaceIdNum) ? workspaceIdNum : undefined,
    );
    const { data, isPending, isError } = useHasActiveSubscription(
      tariffsEnabled ? workspaceId : undefined,
    );

    const isAccessDenied = tariffsEnabled && (isError || !data?.hasAny);
    const shouldBlock = tariffsEnabled && (!workspaceId || isPending || isAccessDenied);

    useEffect(() => {
      if (!tariffsEnabled || !workspaceId || isPending) return;

      if (isAccessDenied) {
        router.replace(profileTariffEntryUrl(workspaceId));
      }
    }, [tariffsEnabled, workspaceId, isPending, isAccessDenied, router]);

    if (shouldBlock) {
      return <Spinner />;
    }

    return <Component {...props} />;
  };

  const name = Component.displayName ?? Component.name ?? 'Component';

  Wrapped.displayName = `WithSubscriptionGuard(${name})`;

  return Wrapped;
}

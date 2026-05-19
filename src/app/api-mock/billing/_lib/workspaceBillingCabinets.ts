import { parseISO } from 'date-fns';

import type { BillingMockState } from '@/app/api-mock/billing/_state/store';
import type { ActiveSubscription, BillingCabinet } from '@/entities/cabinet';
import type { Subscription } from '@/entities/subscription';

function findSubscriptionForCabinet(
  subscriptions: Subscription[],
  cabinetId: string,
  workspaceId: string,
): Subscription | undefined {
  const subscriptionsForCabinet = subscriptions.filter(
    (sub) => sub.cabinet_id === cabinetId && sub.workspace_id === workspaceId,
  );

  if (!subscriptionsForCabinet.length) return undefined;

  const nowMs = Date.now();

  const notExpired = subscriptionsForCabinet.filter(
    (sub) => parseISO(sub.expires_at).getTime() > nowMs,
  );
  const activeAlive = notExpired.find((sub) => sub.status === 'active');

  if (activeAlive) return activeAlive;

  const cancelledAlive = notExpired.find((sub) => sub.cancelled_at);

  if (cancelledAlive) return cancelledAlive;

  const expiredOrPast = subscriptionsForCabinet.filter(
    (sub) => parseISO(sub.expires_at).getTime() <= nowMs,
  );

  if (!expiredOrPast.length) return subscriptionsForCabinet[subscriptionsForCabinet.length - 1];

  return expiredOrPast.reduce((latest, sub) =>
    parseISO(sub.expires_at).getTime() > parseISO(latest.expires_at).getTime() ? sub : latest,
  );
}

function snapshotFrom(full: Subscription): ActiveSubscription {
  const nowMs = Date.now();
  const expiresMs = parseISO(full.expires_at).getTime();
  let status: ActiveSubscription['status'];

  if (expiresMs <= nowMs) {
    status = 'expired';
  } else if (full.cancelled_at) {
    status = 'cancelled';
  } else if (full.status === 'expired') {
    status = 'expired';
  } else if (full.status === 'cancelled') {
    status = 'cancelled';
  } else {
    status = 'active';
  }

  return {
    id: full.id,
    tariff: full.tariff_key,
    status,
    expires_at: full.expires_at,
    durationDays: full.duration_days,
    modules: full.modules,
    sku_packs: full.sku_packs,
    extra_users: full.extra_users,
    recurrent_enabled: full.recurrent_enabled,
    cancelled_at: full.cancelled_at,
  };
}

export function workspaceBillingCabinets(state: BillingMockState): BillingCabinet[] {
  return state.cabinets.map((row) => {
    const raw = findSubscriptionForCabinet(state.subscriptions, row.id, state.workspace.id);

    return {
      id: row.id,
      sid: row.sid,
      name: row.name,
      revenue90d: row.revenue90d,
      activeSubscription: raw ? snapshotFrom(raw) : null,
    };
  });
}

export function workspaceHasAnyActiveSubscription(state: BillingMockState): boolean {
  return workspaceBillingCabinets(state).some((c) => c.activeSubscription?.status === 'active');
}

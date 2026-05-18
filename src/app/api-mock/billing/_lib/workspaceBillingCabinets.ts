import type { BillingMockState } from '@/app/api-mock/billing/_state/store';
import type { ActiveSubscription, BillingCabinet } from '@/entities/cabinet';
import type { Subscription } from '@/entities/subscription';

function findActiveForCabinet(
  subscriptions: Subscription[],
  cabinetId: string,
): Subscription | undefined {
  return subscriptions.find((sub) => sub.cabinet_id === cabinetId && sub.status === 'active');
}

function snapshotFrom(full: Subscription): ActiveSubscription {
  return {
    id: full.id,
    tariff: full.tariff_key,
    status: full.status,
    expires_at: full.expires_at,
    durationDays: full.duration_days,
    modules: full.modules,
    sku_packs: full.sku_packs,
    extra_users: full.extra_users,
  };
}

export function workspaceBillingCabinets(state: BillingMockState): BillingCabinet[] {
  return state.cabinets.map((row) => {
    const raw = findActiveForCabinet(state.subscriptions, row.id);

    return {
      id: row.id,
      sid: row.sid,
      name: row.name,
      revenue90d: row.revenue90d,
      activeSubscription: raw ? snapshotFrom(raw) : null,
    };
  });
}

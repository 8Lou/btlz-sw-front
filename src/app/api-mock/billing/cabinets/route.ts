import { assertMockEnabled, jsonOk } from '@/app/api-mock/billing/_lib/guard';
import { getBillingState } from '@/app/api-mock/billing/_state/store';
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

export async function GET(): Promise<Response> {
  assertMockEnabled();
  const state = getBillingState();
  const body: BillingCabinet[] = state.cabinets.map((row) => {
    const raw = findActiveForCabinet(state.subscriptions, row.id);

    return {
      sid: row.sid,
      name: row.name,
      revenue90d: row.revenue90d,
      activeSubscription: raw ? snapshotFrom(raw) : null,
    };
  });

  return jsonOk(body);
}

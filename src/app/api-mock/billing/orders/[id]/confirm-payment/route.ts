import { assertMockEnabled, jsonError, jsonOk } from '@/app/api-mock/billing/_lib/guard';
import { getBillingState, setBillingState } from '@/app/api-mock/billing/_state/store';
import type { BillingOrder } from '@/entities/billing-order';
import type { SkuPackSize } from '@/entities/tariff';
import type { Subscription } from '@/entities/subscription';

const DAY_MS = 24 * 60 * 60 * 1000;

const SKU_ZERO: Record<SkuPackSize, number> = {
  10: 0,
  50: 0,
  100: 0,
  500: 0,
};

function normalizeSkuPacks(order: BillingOrder): Record<SkuPackSize, number> {
  return { ...SKU_ZERO, ...order.sku_packs };
}

function upsertPaidSubscription(
  subscriptions: Subscription[],
  workspaceId: string,
  order: BillingOrder,
): Subscription[] {
  const nowIso = new Date().toISOString();
  const expires_at = new Date(Date.now() + order.duration_days * DAY_MS).toISOString();

  const cancelled = subscriptions.map((s) =>
    s.cabinet_id === order.cabinet_id && s.status === 'active'
      ? { ...s, status: 'cancelled' as const }
      : s,
  );

  const next: Subscription = {
    id: `${order.id}-sub`,
    cabinet_id: order.cabinet_id,
    workspace_id: workspaceId,
    tariff_key: order.tariff_key,
    status: 'active',
    starts_at: nowIso,
    expires_at,
    duration_days: order.duration_days,
    modules: { ...order.modules },
    sku_packs: normalizeSkuPacks(order),
    extra_users: order.extra_users,
    recurrent_enabled: false,
    recurrent_card_id: null,
    cancelled_at: null,
    cancellation_reason: null,
    created_at: nowIso,
  };

  return [...cancelled, next];
}

export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  assertMockEnabled();

  const { id } = await ctx.params;
  let body: unknown;

  try {
    body = await req.json();
  } catch {
    return jsonError(400, 'Некорректное тело запроса');
  }

  const outcome =
    typeof body === 'object' && body !== null && 'outcome' in body
      ? (body as { outcome?: unknown }).outcome
      : undefined;

  if (outcome !== 'success' && outcome !== 'fail') {
    return jsonError(400, 'Некорректный outcome');
  }

  const state = getBillingState();
  const idx = state.orders.findIndex((o) => o.id === id && o.workspace_id === state.workspace.id);

  if (idx < 0) {
    return jsonError(404, 'Заказ не найден');
  }

  const prev = state.orders[idx];

  if (prev.status !== 'pending') {
    return jsonError(409, 'Заказ уже обработан');
  }

  const orders = [...state.orders];

  if (outcome === 'fail') {
    orders[idx] = { ...prev, status: 'failed' };
    setBillingState({ orders });

    return jsonOk({ ok: true });
  }

  orders[idx] = { ...prev, status: 'paid' };
  const subscriptions = upsertPaidSubscription(state.subscriptions, state.workspace.id, orders[idx]);

  setBillingState({ orders, subscriptions });

  return jsonOk({ ok: true });
}

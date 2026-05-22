import { assertMockEnabled, jsonError, jsonOk } from '@/app/api-mock/billing/_lib/guard';
import { mockResolvePromo } from '@/app/api-mock/billing/_lib/mockPromoResolve';
import { workspaceBillingCabinets } from '@/app/api-mock/billing/_lib/workspaceBillingCabinets';
import { getBillingState } from '@/app/api-mock/billing/_state/store';

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

export async function POST(req: Request): Promise<Response> {
  assertMockEnabled();

  let body: unknown;

  try {
    body = await req.json();
  } catch {
    return jsonError(400, 'Некорректное тело запроса');
  }

  if (!isRecord(body)) {
    return jsonError(400, 'Некорректное тело запроса');
  }

  const code = body.code;
  const cabinet_id = body.cabinet_id;

  if (typeof code !== 'string') {
    return jsonError(400, 'Некорректный промокод');
  }

  if (typeof cabinet_id !== 'string' || cabinet_id === '') {
    return jsonError(400, 'Некорректный кабинет');
  }

  const state = getBillingState();
  const row = state.cabinets.find((c) => c.id === cabinet_id);

  if (!row) {
    return jsonError(404, 'Кабинет не найден');
  }

  const billingCabinets = workspaceBillingCabinets(state);
  const cabinet = billingCabinets.find((c) => c.id === cabinet_id);

  if (!cabinet) {
    return jsonError(404, 'Кабинет не найден');
  }

  return jsonOk(mockResolvePromo(code, cabinet));
}

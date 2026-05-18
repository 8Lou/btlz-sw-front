import { assertMockEnabled, jsonError, jsonOk } from '@/app/api-mock/billing/_lib/guard';
import { getBillingState } from '@/app/api-mock/billing/_state/store';

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  assertMockEnabled();

  const { id } = await ctx.params;
  const state = getBillingState();
  const order = state.orders.find((o) => o.id === id && o.workspace_id === state.workspace.id);

  if (!order) {
    return jsonError(404, 'Заказ не найден');
  }

  return jsonOk(order);
}

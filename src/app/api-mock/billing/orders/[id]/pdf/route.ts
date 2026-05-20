import { assertMockEnabled } from '@/app/api-mock/billing/_lib/guard';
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
    return new Response('Not found', { status: 404 });
  }

  if (order.status !== 'paid') {
    return new Response('Forbidden', { status: 403 });
  }

  const body = `Mock PDF for order ${id}`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': `inline; filename="order-${id}.pdf"`,
    },
  });
}

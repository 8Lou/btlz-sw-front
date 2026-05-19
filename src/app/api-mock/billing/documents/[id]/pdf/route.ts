import { assertMockEnabled } from '@/app/api-mock/billing/_lib/guard';
import { getBillingState } from '@/app/api-mock/billing/_state/store';

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  assertMockEnabled();
  const { id } = await ctx.params;
  const state = getBillingState();
  const doc = state.documents.find((d) => d.id === id);

  if (!doc) {
    return new Response('Not found', { status: 404 });
  }

  const body = `Mock PDF for document ${id}`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': `inline; filename="document-${id}.pdf"`,
    },
  });
}

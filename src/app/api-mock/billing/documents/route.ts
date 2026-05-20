import { assertMockEnabled, jsonOk } from '@/app/api-mock/billing/_lib/guard';
import { getBillingState } from '@/app/api-mock/billing/_state/store';
import { MS_PER_DAY } from '@/shared/consts/timeConstants';

export async function GET(req: Request): Promise<Response> {
  assertMockEnabled();
  const url = new URL(req.url);
  const periodRaw = url.searchParams.get('period');
  const legalEntityId = url.searchParams.get('legal_entity_id');
  const limitRaw = url.searchParams.get('limit');

  const state = getBillingState();
  let rows = [...state.documents];

  const hasLegalFilter = legalEntityId !== null && legalEntityId !== '' && legalEntityId !== 'all';

  if (hasLegalFilter) {
    rows = rows.filter((d) => d.legal_entity_id === legalEntityId);
  }

  if (periodRaw === '30' || periodRaw === '90') {
    const days = periodRaw === '30' ? 30 : 90;
    const cutoff = Date.now() - days * MS_PER_DAY;

    rows = rows.filter((d) => new Date(d.created_at).getTime() >= cutoff);
  }

  rows.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  let take: number | undefined;

  if (limitRaw !== null && limitRaw !== '') {
    const n = Number.parseInt(limitRaw, 10);

    if (Number.isFinite(n) && n > 0) {
      take = Math.min(n, 500);
    }
  }

  if (take !== undefined) {
    rows = rows.slice(0, take);
  }

  return jsonOk(rows);
}

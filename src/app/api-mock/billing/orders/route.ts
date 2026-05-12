import { assertMockEnabled, jsonOk } from '@/app/api-mock/billing/_lib/guard';
import { getBillingState } from '@/app/api-mock/billing/_state/store';
import type { BillingOrder } from '@/entities/billing-order';

export async function GET(req: Request): Promise<Response> {
  assertMockEnabled();
  const url = new URL(req.url);
  const yearRaw = url.searchParams.get('year');
  const yearParsed = yearRaw !== null && yearRaw !== '' ? Number(yearRaw) : undefined;
  const year = yearParsed !== undefined && !Number.isNaN(yearParsed) ? yearParsed : undefined;

  const state = getBillingState();
  let rows: BillingOrder[] = state.orders.filter((o) => o.workspaceId === state.workspace.id);

  if (year !== undefined) {
    rows = rows.filter((o) => new Date(o.createdAt).getFullYear() === year);
  }

  rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return jsonOk(rows);
}

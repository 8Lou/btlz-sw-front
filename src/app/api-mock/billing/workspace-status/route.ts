import { assertMockEnabled, jsonError, jsonOk } from '@/app/api-mock/billing/_lib/guard';
import {
  isMockBillingWorkspaceKnown,
  resolveMockWorkspaceHasAnyActiveSubscription,
} from '@/app/api-mock/billing/_lib/mockWorkspaceAccess';
import { getBillingState } from '@/app/api-mock/billing/_state/store';
import type { NextRequest } from 'next/server';

export async function GET(req: NextRequest): Promise<Response> {
  assertMockEnabled();

  const wid = req.nextUrl.searchParams.get('workspace_id');

  if (!wid) {
    return jsonError(400, 'workspace_id is required');
  }

  const state = getBillingState();

  if (!isMockBillingWorkspaceKnown(wid)) {
    return jsonError(404, 'workspace not found');
  }

  return jsonOk({
    hasAnyActiveSubscription: resolveMockWorkspaceHasAnyActiveSubscription(wid, state),
  });
}

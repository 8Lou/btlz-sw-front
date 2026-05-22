import { assertMockEnabled, jsonOk } from '@/app/api-mock/billing/_lib/guard';
import { getBillingState } from '@/app/api-mock/billing/_state/store';
import type { Subscription } from '@/entities/subscription';

export async function GET(): Promise<Response> {
  assertMockEnabled();
  const state = getBillingState();
  const workspaceSubscriptions: Subscription[] = state.subscriptions.filter(
    (sub) => sub.workspace_id === state.workspace.id,
  );

  return jsonOk(workspaceSubscriptions);
}

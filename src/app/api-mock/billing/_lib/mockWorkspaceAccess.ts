import type { BillingMockState } from '@/app/api-mock/billing/_state/store';
import { MOCK_WORKSPACE } from '@/app/api-mock/billing/_fixtures/workspace';
import { workspaceHasAnyActiveSubscription } from '@/app/api-mock/billing/_lib/workspaceBillingCabinets';
import { BILLING_MOCK_ACCESS_WORKSPACE_IDS } from '@/shared/config/billing';

export function isMockBillingWorkspaceKnown(workspaceId: string): boolean {
  return BILLING_MOCK_ACCESS_WORKSPACE_IDS.has(workspaceId) || workspaceId === MOCK_WORKSPACE.id;
}

export function resolveMockWorkspaceHasAnyActiveSubscription(
  workspaceId: string,
  state: BillingMockState,
): boolean {
  if (BILLING_MOCK_ACCESS_WORKSPACE_IDS.has(workspaceId)) {
    return true;
  }

  if (workspaceId === state.workspace.id) {
    return workspaceHasAnyActiveSubscription(state);
  }

  return false;
}

import { assertMockEnabled, jsonOk } from '@/app/api-mock/billing/_lib/guard';
import { workspaceBillingCabinets } from '@/app/api-mock/billing/_lib/workspaceBillingCabinets';
import { getBillingState } from '@/app/api-mock/billing/_state/store';

export async function GET(): Promise<Response> {
  assertMockEnabled();

  return jsonOk(workspaceBillingCabinets(getBillingState()));
}

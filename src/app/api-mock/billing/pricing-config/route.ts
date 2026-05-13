import { assertMockEnabled, jsonOk } from '@/app/api-mock/billing/_lib/guard';
import { buildPricingConfig } from '@/app/api-mock/billing/_config/pricingConfig';

export async function GET(): Promise<Response> {
  assertMockEnabled();

  return jsonOk(buildPricingConfig());
}

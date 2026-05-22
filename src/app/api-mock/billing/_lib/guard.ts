import { readFeatureFlags } from '@/features/feature-flags/lib/storage.server';
import { resolveBillingApiMockEnabled } from '@/features/feature-flags/lib/resolveBillingApiMockEnabled';

export function assertMockEnabled(): void {
  if (process.env.NODE_ENV === 'production' && !resolveBillingApiMockEnabled(readFeatureFlags())) {
    throw new Response(null, { status: 404 });
  }
}

export function jsonOk<T>(data: T, init?: ResponseInit): Response {
  return Response.json(data, init);
}

export function jsonError(status: number, message: string): Response {
  return Response.json({ message }, { status });
}

import { FLAG_REGISTRY } from '../model/registry';

export const resolveBillingApiMockEnabled = (flags: Record<string, boolean>): boolean => {
  const def = FLAG_REGISTRY.FEAT_BILLING_API_MOCK;
  const flagValue = flags[def.key] ?? def.defaultValue;

  return flagValue;
};

export const resolveBillingApiBase = (flags: Record<string, boolean>): string =>
  resolveBillingApiMockEnabled(flags)
    ? '/api-mock/billing'
    : `${process.env.NEXT_PUBLIC_API_URL as string}/billing`;

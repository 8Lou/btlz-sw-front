export const USE_BILLING_API_MOCK = process.env.NEXT_PUBLIC_USE_BILLING_API_MOCK === 'true';

export const BILLING_API_BASE = USE_BILLING_API_MOCK
  ? '/api-mock/billing'
  : `${process.env.NEXT_PUBLIC_API_URL as string}/billing`;

export const PRICING_SOURCE: 'frontend' | 'backend' = 'backend';

export const RECURRENT_DEFAULT_ON = true as const;

export const MICRO_REVENUE_LIMIT_90D = 9_000_000 as const;

export const RENEWAL_CHECKOUT_MAX_DAYS = 7 as const;

export const TRIAL_HOURS = 72 as const;

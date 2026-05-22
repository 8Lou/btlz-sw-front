function parseWorkspaceIdList(raw: string | undefined): Set<string> {
  return new Set(
    (raw ?? '')
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean),
  );
}

export const BILLING_MOCK_ACCESS_WORKSPACE_IDS = parseWorkspaceIdList(
  process.env.BILLING_MOCK_ACCESS_WORKSPACE_IDS,
);

export const PRICING_SOURCE: 'frontend' | 'backend' = 'backend';

export const RECURRENT_DEFAULT_ON = true as const;

export const MICRO_REVENUE_LIMIT_90D = 9_000_000 as const;

export const RENEWAL_CHECKOUT_MAX_DAYS = 7 as const;

export const TRIAL_HOURS = 72 as const;

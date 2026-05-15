const parseAdminIds = (raw: string | undefined): number[] =>
  (raw ?? '')
    .split(',')
    .map((s) => Number(s.trim()))
    .filter(Boolean);

export const getFeatureFlagsAdminIds = (): number[] =>
  parseAdminIds(process.env.FEATURE_FLAGS_ADMIN_IDS);

export const isFeatureFlagsAdmin = (userId: number): boolean =>
  getFeatureFlagsAdminIds().includes(userId);

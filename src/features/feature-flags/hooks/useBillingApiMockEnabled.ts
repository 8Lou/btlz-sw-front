import { useFeatureFlagStore } from '../model/store';
import { resolveBillingApiMockEnabled } from '../lib/resolveBillingApiMockEnabled';

export const useBillingApiMockEnabled = (): boolean =>
  useFeatureFlagStore((s) => resolveBillingApiMockEnabled(s.flags));

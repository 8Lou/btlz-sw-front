import { useFeatureFlagStore } from '../model/store';
import { resolveTariffsEnabled } from '../lib/resolveTariffsEnabled';

export const useTariffsEnabled = (workspaceId?: number): boolean =>
  useFeatureFlagStore((s) => resolveTariffsEnabled(s.flags, workspaceId));

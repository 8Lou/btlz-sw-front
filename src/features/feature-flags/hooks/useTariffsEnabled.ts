import { parseWorkspaceIdFromString } from '@/shared/utils/parseWorkspaceId';
import { useFeatureFlagStore } from '../model/store';
import { resolveTariffsEnabled } from '../lib/resolveTariffsEnabled';

const toWorkspaceId = (workspaceId?: string | number): number | undefined => {
  if (typeof workspaceId === 'number') {
    return Number.isFinite(workspaceId) ? workspaceId : undefined;
  }

  return parseWorkspaceIdFromString(workspaceId);
};

export const useTariffsEnabled = (workspaceId?: string | number): boolean =>
  useFeatureFlagStore((s) => resolveTariffsEnabled(s.flags, toWorkspaceId(workspaceId)));

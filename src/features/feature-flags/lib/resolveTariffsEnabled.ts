import { isPageEnabled } from '@/shared/guards/enabledPages';
import { FLAG_REGISTRY } from '../model/registry';

export const resolveTariffsEnabled = (
  flags: Record<string, boolean>,
  workspaceId?: number,
): boolean => {
  const def = FLAG_REGISTRY.FEAT_TARIFFS;
  const flagValue = flags[def.key] ?? def.defaultValue;

  if (!flagValue) return false;

  return isPageEnabled('tariffs', workspaceId);
};

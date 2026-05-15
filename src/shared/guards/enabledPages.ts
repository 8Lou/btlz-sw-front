import { isDevEnvironment } from '@/shared/consts/environment';

export type PageFlagConfig = {
  enabled: boolean;
  devOnly?: boolean;
};

export type PageEnabled = boolean | ((workspaceId: number) => boolean) | PageFlagConfig;

function resolvePageEnabled(enabled: PageEnabled, workspaceId?: number): boolean {
  if (typeof enabled === 'function') {
    return workspaceId !== undefined ? enabled(workspaceId) : false;
  }

  if (typeof enabled === 'boolean') {
    return enabled;
  }

  if (!enabled.enabled) {
    return false;
  }

  if (enabled.devOnly && !isDevEnvironment) {
    return false;
  }

  return true;
}

export function isPageEnabled(
  enabledOrKey: keyof typeof ENABLED_PAGES | PageEnabled,
  workspaceId?: number,
): boolean {
  if (typeof enabledOrKey === 'string') {
    return resolvePageEnabled(ENABLED_PAGES[enabledOrKey], workspaceId);
  }

  return resolvePageEnabled(enabledOrKey, workspaceId);
}

/** Настройки и прочие разделы вне FLAG_REGISTRY. */
export const ENABLED_PAGES = {
  tariffs: { enabled: true, devOnly: false },
} satisfies Record<string, PageEnabled>;

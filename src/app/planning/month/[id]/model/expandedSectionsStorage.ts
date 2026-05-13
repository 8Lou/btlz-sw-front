import type { SectionConfig } from '@/shared/ui/section-bar-table';

const STORAGE_KEY_PREFIX = 'monthlyPlanning.expandedSections';

function getStorageKey(workspaceId: number): string {
  return `${STORAGE_KEY_PREFIX}.${workspaceId}`;
}

function isRecordOfBooleans(value: unknown): value is Record<string, boolean> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;

  return Object.values(value).every((v) => typeof v === 'boolean');
}

function readSaved(workspaceId: number): Record<string, boolean> | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = localStorage.getItem(getStorageKey(workspaceId));

    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);

    return isRecordOfBooleans(parsed) ? parsed : null;
  } catch (err) {
    console.warn(
      `Failed to read expandedSections from localStorage (${getStorageKey(workspaceId)})`,
      err,
    );

    return null;
  }
}

export function getDefaultExpandedSections(
  sectionConfigs: SectionConfig[],
): Record<string, boolean> {
  return Object.fromEntries(sectionConfigs.map((s) => [s.id, s.defaultExpanded ?? true]));
}

export function loadExpandedSections(
  workspaceId: number,
  sectionConfigs: SectionConfig[],
): Record<string, boolean> | null {
  const saved = readSaved(workspaceId);

  if (!saved) return null;

  const merged: Record<string, boolean> = {};

  for (const section of sectionConfigs) {
    merged[section.id] =
      typeof saved[section.id] === 'boolean'
        ? saved[section.id]
        : (section.defaultExpanded ?? true);
  }

  return merged;
}

export function saveExpandedSections(
  workspaceId: number,
  expandedSections: Record<string, boolean>,
): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(getStorageKey(workspaceId), JSON.stringify(expandedSections));
  } catch {
    console.warn('Failed to save expanded sections to localStorage');
  }
}

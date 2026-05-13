import type { ChecklistDay } from '@/app/checklist/[id]/model/checklist.types';

export const EMPTY_SEARCH_CLUSTER = '__empty__';

export function getOrderedSearchClusterOptions(rows: ChecklistDay[]): string[] {
  for (const row of rows) {
    const list = row.searchClusters;

    if (list?.length) {
      return list.map((c) => c.searchCluster).filter(Boolean);
    }
  }

  return [];
}

function storageKey(workspaceId: number, nmId: number): string {
  return `checklist:searchPositionsClusters:${workspaceId}:${nmId}`;
}

export function loadSearchPositionsClusters(
  workspaceId: number,
  nmId: number,
): [string, string, string] | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = localStorage.getItem(storageKey(workspaceId, nmId));

    if (!raw) return null;

    const parsed = JSON.parse(raw) as unknown;

    if (!Array.isArray(parsed) || parsed.length !== 3) return null;

    if (!parsed.every((x) => typeof x === 'string')) return null;

    return [parsed[0], parsed[1], parsed[2]];
  } catch {
    return null;
  }
}

export function saveSearchPositionsClusters(
  workspaceId: number,
  nmId: number,
  triple: [string, string, string],
): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(storageKey(workspaceId, nmId), JSON.stringify(triple));
  } catch {
    // ignore quota / private mode
  }
}

function topThreeFromOptions(options: string[]): [string, string, string] {
  const pick = (i: number) => options[i] ?? options[0] ?? EMPTY_SEARCH_CLUSTER;

  return [pick(0), pick(1), pick(2)];
}

export function resolveSearchPositionsTriple(
  options: string[],
  saved: [string, string, string] | null,
): [string, string, string] {
  if (!options.length) {
    return [EMPTY_SEARCH_CLUSTER, EMPTY_SEARCH_CLUSTER, EMPTY_SEARCH_CLUSTER];
  }

  if (saved && saved.length === 3 && saved.every((s) => s && options.includes(s))) {
    return saved;
  }

  return topThreeFromOptions(options);
}

import type { ChecklistDay } from '@/app/checklist/[id]/model/checklist.types';

export const EMPTY_SEARCH_CLUSTER = '__empty__';

export function getOrderedSearchClusterOptions(rows: ChecklistDay[]): string[] {
  // TODO(checklist/search-positions): серверная сборка падала из-за отсутствия модуля;
  // это временная заглушка, нужно вернуть полную логику выбора/сохранения кластеров.
  const unique = new Set<string>();
  rows.forEach((row) => {
    row.searchClusters?.forEach((cluster) => {
      if (cluster.searchCluster) unique.add(cluster.searchCluster);
    });
  });
  return Array.from(unique);
}

export function saveSearchPositionsClusters(
  _workspaceId: number,
  _nmId: number,
  _triple: [string, string, string],
): void {
  // TODO(checklist/search-positions): серверная сборка падала из-за отсутствия модуля;
  // это временная заглушка, нужно вернуть сохранение (localStorage/API).
}

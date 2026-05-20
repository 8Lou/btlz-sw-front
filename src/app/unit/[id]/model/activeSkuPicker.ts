import type { WbCardsFilterTrackedItem } from '@/api';
import type { FilterSource } from '@/features/filter-controller';
import type { SkuItem } from '@/features/sku-select';

const getSkuKey = (item: Pick<SkuItem, 'sid' | 'nmId'>) => `${item.sid ?? ''}|${item.nmId}`;

export const getActiveSkuIdsSeed = (filterSources: FilterSource[] | undefined): number[] => {
  const ids: number[] = [];
  let id = 0;

  for (const source of filterSources ?? []) {
    for (const value of source.values) {
      if (source.type === 'nmId' && value.sid && Boolean(value.isActive)) {
        ids.push(id);
      }

      id++;
    }
  }

  return ids;
};

export const buildActiveSkuDiff = (
  allItems: SkuItem[],
  selectedItems: SkuItem[],
): WbCardsFilterTrackedItem[] => {
  const selectedKeys = new Set(selectedItems.map(getSkuKey));

  return allItems.flatMap((item) => {
    if (!item.sid) return [];

    const nmId = Number(item.nmId);

    if (!Number.isFinite(nmId)) return [];

    const nextIsActive = selectedKeys.has(getSkuKey(item));

    if (nextIsActive === Boolean(item.isActive)) return [];

    return [{ sid: item.sid, nmId, isActive: nextIsActive }];
  });
};

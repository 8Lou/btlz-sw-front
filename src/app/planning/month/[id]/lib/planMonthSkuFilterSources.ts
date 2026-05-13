import type { FilterSource } from '@/features/filter-controller';
import type { SkuSelectorResponse } from '@/api';

const PLAN_MONTH_SKU_DIMS = [
  { list: 'categories', type: 'category', label: 'Категория' },
  { list: 'tradeMarks', type: 'tradeMark', label: 'Бренд' },
  { list: 'tags', type: 'tag', label: 'Теги' },
  { list: 'splices', type: 'splice', label: 'Склейка' },
  { list: 'cabinets', type: 'cabinet', label: 'Кабинет' },
] as const;

/** Ответ /wb-plan-month/sku-selector → структура для фильтров */
export function skuSelectorResponseToFilterSources(data: SkuSelectorResponse): FilterSource[] {
  const out: FilterSource[] = [];

  for (const { list, type, label } of PLAN_MONTH_SKU_DIMS) {
    const arr = data[list];

    if (!arr?.length) continue;

    out.push({
      label,
      type,
      values: arr.map((v) => ({ title: v, value: v })),
    });
  }

  if (data.items?.length) {
    out.push({
      label: 'Артикул',
      type: 'nmId',
      values: data.items.map((i) => ({
        title: i.title || String(i.nmId),
        value: String(i.nmId),
        vendorCode: i.vendorCode || '',
        imageUrl: i.imageUrl,
      })),
    });
  }

  return out;
}

/** Оставляет в блоке «Артикул» только SKU из месячного плана - plannedNmIds */
export function filterFilterSourcesToPlannedNmIds(
  sources?: FilterSource[],
  plannedNmIds?: readonly number[],
): FilterSource[] | undefined {
  if (!sources?.length) return sources;

  if (!plannedNmIds?.length) {
    return sources.map((source) => (source.type === 'nmId' ? { ...source, values: [] } : source));
  }

  const allowed = new Set(plannedNmIds?.map(String));

  return sources.map((source) => {
    if (source.type !== 'nmId') return source;

    return {
      ...source,
      values: source.values.filter((v) => allowed.has(String(v.value))),
    };
  });
}

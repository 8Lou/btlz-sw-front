import type {
  WbUnitFacetedOptionBase,
  WbUnitFilterOptions,
  WbUnitNmIdFacetedOption,
} from '@/api';
import type { FilterSource } from '@/features/filter-controller';
import type { filterFields, frontFilters } from './filter.types';

export function toNumberIfPossible(v: string): string | number {
  const n = Number(v);

  return Number.isFinite(n) && v.trim() !== '' ? n : v;
}

export function buildSlFiltersForOptions(
  cur: frontFilters,
): Record<string, Array<string | number>> {
  const sl: Record<string, Array<string | number>> = {};

  if (cur.nmId?.length) sl.nmId = cur.nmId.map(toNumberIfPossible);

  if (cur.vendorCode) sl.vendorCode = [cur.vendorCode];

  if (cur.brand) sl.tradeMark = [cur.brand];

  if (cur.subjectName) sl.category = [cur.subjectName];

  if (cur.tags) sl.tag = [toNumberIfPossible(cur.tags)];

  if (cur.gluing) sl.splice = [toNumberIfPossible(cur.gluing)];

  if (cur.cabinet) sl.cabinet = [toNumberIfPossible(cur.cabinet)];

  if (cur.abc) sl.abc = [cur.abc];

  return sl;
}

const filterTypeToApiKey: Record<string, string> = {
  vendorCode: 'vendorCode',
  brand: 'tradeMark',
  subjectName: 'category',
  tags: 'tag',
  gluing: 'splice',
};

export function filterSourcesToApiFilters(
  resolved: Record<string, string[]>,
): Record<string, Array<string | number>> {
  const result: Record<string, Array<string | number>> = {};

  for (const [type, values] of Object.entries(resolved)) {
    const apiKey = filterTypeToApiKey[type] ?? type;

    if (values.length) result[apiKey] = values.map(toNumberIfPossible);
  }

  return result;
}

export function filterFieldsToSources(ff: filterFields): FilterSource[] {
  return [
    { label: 'SKU', type: 'nmId', values: ff.nmId },
    { label: 'Артикулы', type: 'vendorCode', values: ff.vendorCode },
    { label: 'Бренды', type: 'brand', values: ff.brand },
    { label: 'Категории', type: 'subjectName', values: ff.subjectName },
    { label: 'Теги', type: 'tags', values: ff.tags },
    { label: 'Склейка', type: 'gluing', values: ff.gluing },
    { label: 'Кабинету', type: 'cabinet', values: ff.cabinet },
    { label: 'ABC', type: 'abc', values: ff.abc },
  ];
}

export function mapUnitOptionsToFilterFields(
  options: WbUnitFilterOptions,
): filterFields {
  const mapList = (rows?: WbUnitFacetedOptionBase[]) =>
    (rows ?? []).map((o) => ({ title: o.title, value: String(o.value) }));
  const mapNmIdList = (rows?: WbUnitNmIdFacetedOption[]) =>
    (rows ?? []).map((o) => ({
      title: o.vendorCode ?? o.title,
      value: String(o.value),
      vendorCode: o.vendorCode,
      imageUrl: o.imageUrl,
      sid: o.sid,
      isActive: o.isActive,
    }));

  return {
    nmId: mapNmIdList(options.nmId),
    vendorCode: mapList(options.vendorCode),
    brand: mapList(options.tradeMark),
    subjectName: mapList(options.category),
    tags: mapList(options.tag),
    gluing: mapList(options.splice),
    cabinet: mapList(options.cabinet),
    abc: mapList(options.abc),
  };
}

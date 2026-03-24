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
  return sl;
}

export type UnitFacetOption = { title: string; value: string | number };

export function mapUnitOptionsToFilterFields(
  options: Record<string, UnitFacetOption[] | undefined>,
): filterFields {
  const mapList = (rows?: UnitFacetOption[]) =>
    (rows ?? []).map((o) => ({ title: o.title, value: String(o.value) }));
  return {
    nmId: mapList(options.nmId),
    vendorCode: mapList(options.vendorCode),
    brand: mapList(options.tradeMark),
    subjectName: mapList(options.category),
    tags: mapList(options.tag),
    gluing: mapList(options.splice),
  };
}

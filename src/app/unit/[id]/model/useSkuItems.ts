import { useMemo } from 'react';
import { SkuItem } from '@/features/sku-select';
import type { filterFields } from './filter.types';
import type { UnitRow } from './UnitRow';

export function useSkuItems(fields: filterFields, unitData: UnitRow[]): SkuItem[] {
  const lookup = useMemo(() => {
    const map = new Map<number, { title: string; vendorCode: string; imageUrl: string }>();
    unitData.forEach((row) => {
      if (!map.has(row.nmId))
        map.set(row.nmId, { title: row.title, vendorCode: row.vendorCode, imageUrl: row.imageUrl });
    });
    return map;
  }, [unitData]);

  return useMemo(
    () =>
      fields.nmId.map((option) => {
        const nmId = Number(option.value);
        const extra = lookup.get(nmId);
        return {
          id: nmId,
          title: extra?.title ?? option.title,
          nmId: option.value,
          vendorCode: extra?.vendorCode ?? '',
          imageUrl: extra?.imageUrl,
        };
      }),
    [fields.nmId, lookup],
  );
}

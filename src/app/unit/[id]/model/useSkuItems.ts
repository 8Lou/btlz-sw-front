import { useMemo, useRef } from 'react';
import { SkuItem } from '@/features/sku-select';
import type { filterFields } from './filter.types';
import type { UnitRow } from './UnitRow';

export function useSkuItems(fields: filterFields, unitData: UnitRow[]): SkuItem[] {
  const imageCacheRef = useRef(
    new Map<number, { title: string; vendorCode: string; imageUrl: string }>(),
  );

  return useMemo(() => {
    unitData.forEach((row) => {
      if (!imageCacheRef.current.has(row.nmId)) {
        imageCacheRef.current.set(row.nmId, {
          title: row.title,
          vendorCode: row.vendorCode,
          imageUrl: row.imageUrl,
        });
      }
    });

    return fields.nmId.map((option) => {
      const nmId = Number(option.value);
      const extra = imageCacheRef.current.get(nmId);

      return {
        id: nmId,
        title: extra?.title ?? option.title,
        nmId: option.value,
        vendorCode: extra?.vendorCode ?? '',
        imageUrl: extra?.imageUrl,
      };
    });
  }, [fields.nmId, unitData]);
}

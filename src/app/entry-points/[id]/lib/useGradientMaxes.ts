import { useMemo } from 'react';
import type { EntryRow } from '../types';
import {
  FILTER_BLOCK_ROWS,
  PRODUCTS_MOCK,
  SOURCE_BLOCK_ROWS,
  SOURCE_HEADER_PRODUCT,
} from '../mocks';

export interface GradientMaxes {
  impressionsShare: number;
  clicksShare: number;
  bagsShare: number;
  ordersShare: number;
  clickToBag: number;
  bagToOrder: number;
  clickToOrder: number;
  potential10x: number;
}

const GRADIENT_KEYS: (keyof GradientMaxes)[] = [
  'impressionsShare',
  'clicksShare',
  'bagsShare',
  'ordersShare',
  'clickToBag',
  'bagToOrder',
  'clickToOrder',
  'potential10x',
];

// TEMP: gradientMaxes — вычисление максимумов колонок выполняется на клиенте по моковым данным.
// После интеграции с API максимумы должны приходить с бэка вместе с данными таблицы (см. CALCULATIONS_BACKEND.md).
export const useGradientMaxes = (): GradientMaxes => {
  return useMemo(() => {
    const rows: EntryRow[] = [
      ...SOURCE_HEADER_PRODUCT.rows,
      ...FILTER_BLOCK_ROWS,
      SOURCE_BLOCK_ROWS[0],
      ...PRODUCTS_MOCK.flatMap((product) => product.rows),
    ];

    const result = {} as GradientMaxes;
    for (const key of GRADIENT_KEYS) {
      let maxValue = 0;
      for (const row of rows) {
        const value = Number(row[key]);
        if (Number.isFinite(value) && value > maxValue) maxValue = value;
      }
      result[key] = maxValue;
    }
    return result;
  }, []);
};

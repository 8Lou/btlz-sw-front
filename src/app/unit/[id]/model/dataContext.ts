import { createContext } from 'react';
import { filterFields } from './filter.types';
import { UnitRow } from './UnitRow';

export const UnitDataContext = createContext({
  unitData: [] as UnitRow[],
  filterFields: {} as filterFields,
  totalData: 0,
  updateRow: (_updatedRow: UnitRow) => {},
  patchRow: (_nmId: string | number, _patch: Record<string, unknown>, _sid?: string) => {},
  toggleActiveSkuRow: (_row: UnitRow, _nextIsActive: boolean) => {},
});

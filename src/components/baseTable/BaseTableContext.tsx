import { WbTag } from '@/api/api';
import { UnitRow } from '@/app/unit/types';
import React, { createContext, ReactNode, useContext } from 'react';

/**
 * Контекст для тех данных которых не должно быть в BaseTable
 * */

function createGenericContext<T>() {
  const context = createContext<T | undefined>(undefined);

  const useGenericContext = () => {
    const ctx = useContext(context);
    if (ctx === undefined) {
      throw new Error('useGenericContext must be used within a Provider');
    }
    return ctx;
  };

  type ProviderProps = {
    value: T;
    children: ReactNode;
  };

  const GenericProvider: React.FC<ProviderProps> = ({ value, children }) => (
    <context.Provider value={value}>{children}</context.Provider>
  );

  return [GenericProvider, useGenericContext] as const;
}

const [BaseTableProvider, useBaseTableContext] = createGenericContext<{
  allTags: WbTag[];
  revalidateTags: () => void;
  revalidateTable: () => void;
  importUnitData: (headers: string[], rows: UnitRow[]) => Promise<void>;
  selectedCabinetSid: string
  setSelectedCabinetSid: (selectedCabinetSid: string) => void
}>();

export { BaseTableProvider, useBaseTableContext };


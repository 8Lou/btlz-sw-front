import { createContext } from 'react';
import type { StoreApi } from 'zustand';
import type { EditableCellStore } from './useCreateEditableCellStore';

export function createEditableCellContext<TRowData, TValue>(
  defaultStore: StoreApi<EditableCellStore<TRowData, TValue>>,
) {
  return createContext<StoreApi<EditableCellStore<TRowData, TValue>>>(defaultStore);
}

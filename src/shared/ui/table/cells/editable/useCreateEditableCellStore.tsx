import { Cell } from '@tanstack/react-table';
import { useRef } from 'react';
import { createStore, StoreApi } from 'zustand';

export interface EditableCellStore<TRowData, TValue> {
  editingCell: Cell<TRowData, TValue> | null;
  startEditing: (cell: Cell<TRowData, TValue>) => void;
  stopEditing: () => void;
}

export function useCreateEditableCellStore<TRowData, TValue>() {
  const storeRef = useRef<ReturnType<typeof createEditableCellStore<TRowData, TValue>>>(void 0);
  if (!storeRef.current) {
    storeRef.current = createEditableCellStore<TRowData, TValue>();
  }
  return storeRef.current;
}

export function createEditableCellStore<TRowData, TValue>(): StoreApi<
  EditableCellStore<TRowData, TValue>
> {
  return createStore<EditableCellStore<TRowData, TValue>>((set) => ({
    editingCell: null,
    startEditing: (cell) =>
      set({
        editingCell: cell,
      }),
    stopEditing: () => set({ editingCell: null }),
  }));
}

import { Cell } from '@tanstack/react-table';
import { useRef } from 'react';
import { createStore, StoreApi } from 'zustand';

export interface EditableCellStore<TRowData, TValue> {
  editingCell: Cell<TRowData, TValue> | null;
  /** Если задано — редактор откроется с этой строкой вместо текущего значения ячейки.
   *  Используется для «type-to-edit»: при наборе клавиши на выделенной ячейке. */
  pendingInitialValue: string | null;
  startEditing: (cell: Cell<TRowData, TValue>, initialValue?: string) => void;
  stopEditing: () => void;
  consumePendingInitialValue: () => string | null;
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
  return createStore<EditableCellStore<TRowData, TValue>>((set, get) => ({
    editingCell: null,
    pendingInitialValue: null,
    startEditing: (cell, initialValue) =>
      set({
        editingCell: cell,
        pendingInitialValue: initialValue ?? null,
      }),
    stopEditing: () => set({ editingCell: null, pendingInitialValue: null }),
    consumePendingInitialValue: () => {
      const v = get().pendingInitialValue;

      if (v != null) set({ pendingInitialValue: null });

      return v;
    },
  }));
}

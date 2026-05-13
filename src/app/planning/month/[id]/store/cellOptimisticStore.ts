import { create } from 'zustand';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';

/**
 * Стор оптимистичных правок ячеек.
 *
 * Принципиально живёт ВНЕ page.tsx state — иначе любая правка через setLocalData
 * триггерит ререндер всей таблицы (~5000 ячеек, 500+ мс на крупных датасетах).
 *
 * Каждая ячейка подписывается ТОЛЬКО на свою позицию `(nmId, field)` — re-render
 * получает только она.
 */
interface CellOptimisticStore {
  patches: Map<number, Partial<MonthlyPlanningRow>>;
  applyPatch: (nmId: number, patch: Partial<MonthlyPlanningRow>) => void;
  /** Удаляет из патчей те поля, которые в canonical-данных уже совпадают. */
  clearMatching: (rows: MonthlyPlanningRow[]) => void;
  reset: () => void;
}

export const useCellOptimisticStore = create<CellOptimisticStore>((set) => ({
  patches: new Map(),

  applyPatch: (nmId, patch) =>
    set((state) => {
      const next = new Map(state.patches);
      const existing = next.get(nmId) ?? {};

      next.set(nmId, { ...existing, ...patch });

      return { patches: next };
    }),

  clearMatching: (rows) =>
    set((state) => {
      if (state.patches.size === 0) return state;

      const next = new Map(state.patches);
      let changed = false;

      for (const row of rows) {
        const patch = next.get(row.nmId);

        if (!patch) continue;

        const remaining: Record<string, unknown> = {};

        for (const [field, value] of Object.entries(patch)) {
          const canonical = (row as unknown as Record<string, unknown>)[field];

          // Если бэк не вернул поле (undefined) — патч оставляем,
          // иначе оптимистичное значение сбросится в "—" сразу после ответа.
          if (canonical === undefined) {
            remaining[field] = value;
            continue;
          }

          if (canonical === value) {
            changed = true;
            continue;
          }

          remaining[field] = value;
        }

        const remainingKeys = Object.keys(remaining);

        if (remainingKeys.length === 0) {
          next.delete(row.nmId);
          changed = true;
        } else if (remainingKeys.length !== Object.keys(patch).length) {
          next.set(row.nmId, remaining as Partial<MonthlyPlanningRow>);
        }
      }

      if (!changed) return state;

      return { patches: next };
    }),

  reset: () => set({ patches: new Map() }),
}));

/** Точечный селектор для одного поля одной строки — стабильное значение → точечный re-render. */
export function selectOptimisticFieldValue<K extends keyof MonthlyPlanningRow>(
  nmId: number,
  field: K,
) {
  return (state: CellOptimisticStore): MonthlyPlanningRow[K] | undefined =>
    state.patches.get(nmId)?.[field];
}

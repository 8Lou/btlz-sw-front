import { useEffect } from 'react';
import { useCellOptimisticStore } from './cellOptimisticStore';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';

const STORAGE_VERSION = 1;

type PersistedField = 'forecastSalesTrend' | 'forecastExternalSales';
const PERSISTED_FIELDS: readonly PersistedField[] = ['forecastSalesTrend', 'forecastExternalSales'];

interface PersistedRecord {
  version: number;
  values: Record<string, Partial<Pick<MonthlyPlanningRow, PersistedField>>>;
}

function getStorageKey(
  workspaceId: number | undefined,
  month: number,
  year: number,
): string | null {
  if (workspaceId === undefined) return null;

  return `planning-month-forecast-local:${workspaceId}:${year}:${month}`;
}

function loadFromStorage(key: string): PersistedRecord['values'] | null {
  try {
    const raw = window.localStorage.getItem(key);

    if (!raw) return null;

    const parsed: PersistedRecord = JSON.parse(raw);

    if (parsed.version !== STORAGE_VERSION) return null;

    return parsed.values ?? null;
  } catch {
    return null;
  }
}

function saveToStorage(key: string, values: PersistedRecord['values']): void {
  try {
    if (Object.keys(values).length === 0) {
      window.localStorage.removeItem(key);

      return;
    }

    const payload: PersistedRecord = { version: STORAGE_VERSION, values };

    window.localStorage.setItem(key, JSON.stringify(payload));
  } catch {
    // localStorage недоступен (приватный режим / квота) — игнорируем.
  }
}

/**
 * Гидрирует optimistic-стор из localStorage и подписывается на изменения, чтобы
 * сохранять локальные правки `forecastSalesTrend` / `forecastExternalSales`
 * между перезагрузками, пока значения не попали в ответ бэка после upsert.
 */
export function useForecastLocalPersistence(
  workspaceId: number | undefined,
  month: number,
  year: number,
): void {
  useEffect(() => {
    const key = getStorageKey(workspaceId, month, year);

    if (!key) return;

    const stored = loadFromStorage(key);

    if (stored) {
      const store = useCellOptimisticStore.getState();

      for (const [nmIdStr, fields] of Object.entries(stored)) {
        const nmId = Number(nmIdStr);

        if (!Number.isFinite(nmId)) continue;

        store.applyPatch(nmId, fields);
      }
    }

    const unsubscribe = useCellOptimisticStore.subscribe((state) => {
      const values: PersistedRecord['values'] = {};

      for (const [nmId, patch] of state.patches.entries()) {
        const persistedPatch: Partial<Pick<MonthlyPlanningRow, PersistedField>> = {};
        let hasField = false;

        for (const field of PERSISTED_FIELDS) {
          const value = patch[field];

          if (value === undefined) continue;

          persistedPatch[field] = value;
          hasField = true;
        }

        if (hasField) values[String(nmId)] = persistedPatch;
      }

      saveToStorage(key, values);
    });

    return unsubscribe;
  }, [workspaceId, month, year]);
}

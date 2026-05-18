// TEMP: перенести на бэк. localStorage — временный слой персистентности
// статусов задач. На проде статус/since должны жить в wb_action_plan_task_state
// (sl-back, Фаза 6 плана .claude/plans/20260513000000_action-plan-v2-backend.md).
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ActionPlanStatus } from './action-plan.types';

interface StoredEntry {
  status: ActionPlanStatus;
  since: string; // ISO timestamp смены статуса
}
type Stored = Record<string, StoredEntry>;

// v2: расширили формат до { status, since } — нужно для подсчёта «В работе: N дн.»
// от момента переключения, а не от появления задачи.
const STORAGE_PREFIX = 'action-plan-status-v2:';

function readStored(workspaceId: number | null): Stored {
  if (workspaceId == null || typeof window === 'undefined') return {};

  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + workspaceId);

    if (!raw) return {};

    const parsed = JSON.parse(raw);

    return typeof parsed === 'object' && parsed !== null ? (parsed as Stored) : {};
  } catch {
    return {};
  }
}

function writeStored(workspaceId: number | null, value: Stored): void {
  if (workspaceId == null || typeof window === 'undefined') return;

  try {
    localStorage.setItem(STORAGE_PREFIX + workspaceId, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export function useStatusOverride(workspaceId: number | null) {
  // Синхронный init из localStorage: чтобы фильтр «лог» по дате (statusSince)
  // не пустел на первом рендере до срабатывания эффекта.
  const [stored, setStored] = useState<Stored>(() => readStored(workspaceId));

  useEffect(() => {
    setStored(readStored(workspaceId));
  }, [workspaceId]);

  const overrides = useMemo<Record<string, ActionPlanStatus>>(() => {
    const out: Record<string, ActionPlanStatus> = {};

    for (const [id, entry] of Object.entries(stored)) out[id] = entry.status;

    return out;
  }, [stored]);

  const statusSince = useMemo<Record<string, string>>(() => {
    const out: Record<string, string> = {};

    for (const [id, entry] of Object.entries(stored)) out[id] = entry.since;

    return out;
  }, [stored]);

  const setStatus = useCallback(
    (rowId: string, status: ActionPlanStatus) => {
      setStored((prev) => {
        const next: Stored = {
          ...prev,
          [rowId]: { status, since: new Date().toISOString() },
        };

        writeStored(workspaceId, next);

        return next;
      });
    },
    [workspaceId],
  );

  return { overrides, statusSince, setStatus };
}

// TEMP: перенести на бэк. localStorage — временный слой персистентности ручных
// override'ов фазы SKU. На проде должны жить в wb_action_plan_task_state
// (sl-back, Фаза 6 плана .claude/plans/20260513000000_action-plan-v2-backend.md).
import { useCallback, useEffect, useState } from 'react';
import type { ManualIntent, ManualOverride } from './action-plan.types';

type Overrides = Record<number, ManualOverride>;

const STORAGE_PREFIX = 'action-plan-manual-overrides-v3:';

function read(workspaceId: number | null): Overrides {
  if (workspaceId == null || typeof window === 'undefined') return {};

  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + workspaceId);

    if (!raw) return {};

    const parsed = JSON.parse(raw);

    return typeof parsed === 'object' && parsed !== null ? (parsed as Overrides) : {};
  } catch {
    return {};
  }
}

function write(workspaceId: number | null, value: Overrides): void {
  if (workspaceId == null || typeof window === 'undefined') return;

  try {
    localStorage.setItem(STORAGE_PREFIX + workspaceId, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export function useManualOverrides(workspaceId: number | null) {
  const [overrides, setOverrides] = useState<Overrides>({});

  useEffect(() => {
    setOverrides(read(workspaceId));
  }, [workspaceId]);

  const setIntent = useCallback(
    (nmId: number, intent: ManualIntent | null) => {
      setOverrides((prev) => {
        const next = { ...prev };

        if (intent == null) {
          delete next[nmId];
        } else {
          next[nmId] = { intent };
        }

        write(workspaceId, next);

        return next;
      });
    },
    [workspaceId],
  );

  return { overrides, setIntent };
}

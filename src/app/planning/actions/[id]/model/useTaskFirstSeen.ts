// TEMP: перенести на бэк. localStorage — временный слой персистентности даты
// «появления» задачи. На проде first_seen должен жить в
// wb_action_plan_task_state (sl-back, Фаза 6 плана переноса).
import { useCallback, useEffect, useMemo, useState } from 'react';
import { USE_ACTION_PLAN_MOCK } from './actionPlanMock';
import { MS_IN_DAY } from './action-plan.types';

type FirstSeenMap = Record<string, string>;

const STORAGE_PREFIX = 'action-plan-firstseen-v2:';

// MOCK (только при USE_ACTION_PLAN_MOCK): разброс «появилось N дней назад»
// из распределения [сегодня, 1д, 2д, 3д, 7д, 30д], детерминированно по taskId.
const MOCK_AGES_DAYS = [0, 1, 2, 3, 7, 30];

function hashTaskId(s: string): number {
  let h = 0;

  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) | 0;
  }

  return Math.abs(h);
}

function mockFirstSeenIso(taskId: string): string {
  const ageDays = MOCK_AGES_DAYS[hashTaskId(taskId) % MOCK_AGES_DAYS.length];
  const date = new Date(Date.now() - ageDays * MS_IN_DAY);

  return date.toISOString();
}

function read(workspaceId: number | null): FirstSeenMap {
  if (workspaceId == null || typeof window === 'undefined') return {};

  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + workspaceId);

    if (!raw) return {};

    const parsed = JSON.parse(raw);

    return typeof parsed === 'object' && parsed !== null ? (parsed as FirstSeenMap) : {};
  } catch {
    return {};
  }
}

function write(workspaceId: number | null, value: FirstSeenMap): void {
  if (workspaceId == null || typeof window === 'undefined') return;

  try {
    localStorage.setItem(STORAGE_PREFIX + workspaceId, JSON.stringify(value));
  } catch {
    // ignore
  }
}

// Регистрирует «первое появление» каждого taskId. После первой регистрации
// дата не меняется, даже если задача исчезла и снова появилась — это нужно
// чтобы мерить «сколько дней не в работе».
export function useTaskFirstSeen(workspaceId: number | null, taskIds: string[]) {
  // Синхронный init из localStorage: иначе на первом рендере map={} и фильтр
  // по дате временно отсекает все строки до того, как сработает эффект.
  const [map, setMap] = useState<FirstSeenMap>(() => read(workspaceId));

  useEffect(() => {
    setMap(read(workspaceId));
  }, [workspaceId]);

  // Регистрируем новые id'шники (которых ещё нет в map). Реально «первое
  // появление» = момент первой регистрации (now). Под USE_ACTION_PLAN_MOCK —
  // подкладываем разброс дат, чтобы видеть индикаторы давности.
  // setMap(prev => …) исключает зависимость от текущего map и устраняет цикл;
  // taskIds в page.tsx уже мемоизирован, лишних запусков эффекта не будет.
  useEffect(() => {
    if (taskIds.length === 0) return;

    setMap((prev) => {
      let changed = false;
      const next = { ...prev };

      for (const id of taskIds) {
        if (!next[id]) {
          next[id] = USE_ACTION_PLAN_MOCK ? mockFirstSeenIso(id) : new Date().toISOString();
          changed = true;
        }
      }

      if (!changed) return prev;

      write(workspaceId, next);

      return next;
    });
  }, [taskIds, workspaceId]);

  const reset = useCallback(
    (rowId: string) => {
      setMap((prev) => {
        const now = new Date().toISOString();
        const next = { ...prev, [rowId]: now };

        write(workspaceId, next);

        return next;
      });
    },
    [workspaceId],
  );

  return useMemo(() => ({ firstSeen: map, reset }), [map, reset]);
}

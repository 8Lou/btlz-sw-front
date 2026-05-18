// TEMP: перенести на бэк. localStorage — временный слой персистентности
// комментариев задач. На проде комментарии должны жить в
// wb_action_plan_task_state.comments (sl-back, Фаза 6 плана переноса).
import { useCallback, useEffect, useMemo, useState } from 'react';
import { USE_ACTION_PLAN_MOCK } from './actionPlanMock';
import { MS_IN_DAY } from './action-plan.types';

export interface TaskComment {
  id: string;
  date: string; // ISO
  text: string;
}

type CommentsMap = Record<string, TaskComment[]>;

const STORAGE_PREFIX = 'action-plan-comments-v1:';

// MOCK (только при USE_ACTION_PLAN_MOCK): стартовые комментарии для демо.
// Раздаём детерминированно по hash(taskId) первым 3-5 задачам.
const MOCK_COMMENTS: TaskComment[][] = [
  [
    { id: 'm1', date: daysAgoIso(7), text: 'Запустили тест CTR, 3 новые обложки' },
    { id: 'm2', date: daysAgoIso(4), text: 'Лучший CTR у варианта на белом фоне' },
    { id: 'm3', date: daysAgoIso(1), text: 'Зафиксировали обложку, ждём накопления данных' },
  ],
  [
    { id: 'm1', date: daysAgoIso(5), text: 'Подняли CPM на 15%, позиция выросла на 8 пунктов' },
    { id: 'm2', date: daysAgoIso(2), text: 'ДРР в пределах, продолжаем' },
  ],
  [
    { id: 'm1', date: daysAgoIso(10), text: 'Запросили доп. поставку у поставщика' },
    { id: 'm2', date: daysAgoIso(6), text: 'Подтвердили отгрузку на 28.05' },
    { id: 'm3', date: daysAgoIso(2), text: 'Товар на приёмке' },
  ],
  [
    { id: 'm1', date: daysAgoIso(3), text: 'Сравнили карточку с лидером, отдали ТЗ дизайнеру' },
    { id: 'm2', date: daysAgoIso(1), text: 'Дизайнер прислал первый вариант, согласовали правки' },
  ],
  [
    { id: 'm1', date: daysAgoIso(8), text: 'Снизили цену до СПП на 5%, ждём отклика' },
    { id: 'm2', date: daysAgoIso(3), text: 'Заказы выросли на 12%, маржа в норме' },
    { id: 'm3', date: daysAgoIso(0), text: 'Подняли цену обратно на 2%' },
  ],
];

function daysAgoIso(days: number): string {
  return new Date(Date.now() - days * MS_IN_DAY).toISOString();
}

function hashTaskId(s: string): number {
  let h = 0;

  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;

  return Math.abs(h);
}

function makeCommentId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  return `c-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function read(workspaceId: number | null): CommentsMap {
  if (workspaceId == null || typeof window === 'undefined') return {};

  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + workspaceId);

    if (!raw) return {};

    const parsed = JSON.parse(raw);

    return typeof parsed === 'object' && parsed !== null ? (parsed as CommentsMap) : {};
  } catch {
    return {};
  }
}

function write(workspaceId: number | null, value: CommentsMap): void {
  if (workspaceId == null || typeof window === 'undefined') return;

  try {
    localStorage.setItem(STORAGE_PREFIX + workspaceId, JSON.stringify(value));
  } catch {
    // ignore
  }
}

export function useTaskComments(workspaceId: number | null, taskIds: string[]) {
  // Синхронный init из localStorage: иначе при заданном date-range комментарии
  // и мок-сиды «мигают» при каждом ререндере.
  const [map, setMap] = useState<CommentsMap>(() => read(workspaceId));

  useEffect(() => {
    setMap(read(workspaceId));
  }, [workspaceId]);

  // MOCK: под USE_ACTION_PLAN_MOCK для первых 5 task'ов (детерминированно по
  // hash) подкладываем стартовые комментарии, если их ещё нет. В dev/prod — нет.
  // setMap(prev => …) убирает зависимость от map и риск stale-замыкания при
  // быстрой смене taskIds; клонируем MOCK_COMMENTS, чтобы не шарить ссылку
  // между задачами и не коллидировать id'шники (m1/m2/m3) поверх tasks.
  useEffect(() => {
    if (!USE_ACTION_PLAN_MOCK) return;

    if (taskIds.length === 0) return;

    setMap((prev) => {
      let changed = false;
      const next = { ...prev };
      const sorted = [...taskIds].sort((a, b) => hashTaskId(a) - hashTaskId(b));

      for (let i = 0; i < Math.min(5, sorted.length); i++) {
        const id = sorted[i];

        if (next[id] && next[id].length > 0) continue;

        next[id] = MOCK_COMMENTS[i % MOCK_COMMENTS.length].map((c) => ({
          ...c,
          id: `${id}-${c.id}`,
        }));
        changed = true;
      }

      if (!changed) return prev;

      write(workspaceId, next);

      return next;
    });
  }, [taskIds, workspaceId]);

  const addComment = useCallback(
    (taskId: string, text: string) => {
      const trimmed = text.trim();

      if (!trimmed) return;

      setMap((prev) => {
        const list = prev[taskId] ?? [];
        const next = {
          ...prev,
          [taskId]: [
            ...list,
            { id: makeCommentId(), date: new Date().toISOString(), text: trimmed },
          ],
        };

        write(workspaceId, next);

        return next;
      });
    },
    [workspaceId],
  );

  const updateComment = useCallback(
    (taskId: string, commentId: string, text: string) => {
      const trimmed = text.trim();

      if (!trimmed) return;

      setMap((prev) => {
        const list = prev[taskId] ?? [];
        const next = {
          ...prev,
          [taskId]: list.map((c) => (c.id === commentId ? { ...c, text: trimmed } : c)),
        };

        write(workspaceId, next);

        return next;
      });
    },
    [workspaceId],
  );

  const removeComment = useCallback(
    (taskId: string, commentId: string) => {
      setMap((prev) => {
        const list = prev[taskId] ?? [];
        const next = { ...prev, [taskId]: list.filter((c) => c.id !== commentId) };

        write(workspaceId, next);

        return next;
      });
    },
    [workspaceId],
  );

  return useMemo(
    () => ({ comments: map, addComment, updateComment, removeComment }),
    [map, addComment, updateComment, removeComment],
  );
}

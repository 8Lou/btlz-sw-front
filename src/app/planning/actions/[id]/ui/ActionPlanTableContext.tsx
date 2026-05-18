import { createContext, useContext } from 'react';
import type { ActionPlanStatus } from '../model/action-plan.types';
import type { TaskComment } from '../model/useTaskComments';

// Per-table данные/коллбэки для ячеек (статусы, комментарии, «появилась»).
// Через контекст, чтобы ColumnDef оставались чистыми, а не пересобирались
// при каждом изменении карт.
export interface ActionPlanTableCtx {
  firstSeen: Record<string, string>;
  statusSince: Record<string, string>;
  comments: Record<string, TaskComment[]>;
  // Сворачивание лога по (nmId, actionId, clusterScope) — план §10.
  // Хранится множество раскрытых group key. Обработчик переключает их.
  expandedLogGroups: ReadonlySet<string>;
  toggleLogGroup: (key: string) => void;
  setStatus: (rowId: string, status: ActionPlanStatus) => void;
  onAddComment: (taskId: string, text: string) => void;
  onUpdateComment: (taskId: string, commentId: string, text: string) => void;
  onRemoveComment: (taskId: string, commentId: string) => void;
}

const ActionPlanTableContext = createContext<ActionPlanTableCtx | null>(null);

export const ActionPlanTableProvider = ActionPlanTableContext.Provider;

export function useActionPlanTableCtx(): ActionPlanTableCtx {
  const ctx = useContext(ActionPlanTableContext);

  if (!ctx) {
    throw new Error('useActionPlanTableCtx must be used within ActionPlanTableProvider');
  }

  return ctx;
}

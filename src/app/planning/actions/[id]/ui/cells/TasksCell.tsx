import { useCallback } from 'react';
import {
  MS_IN_DAY,
  type ActionPlanRow,
  type ActionPlanStatus,
} from '../../model/action-plan.types';
import { StatusSelect } from '../StatusSelect';
import { useActionPlanTableCtx } from '../ActionPlanTableContext';
import { formatFirstSeen, workEmoji } from './helpers';

function formatStatusDate(iso: string): string {
  const d = new Date(iso);

  return Number.isNaN(d.getTime())
    ? '—'
    : d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: '2-digit' });
}

interface Props {
  row: ActionPlanRow;
}

export const TasksCell = ({ row }: Props) => {
  const { firstSeen, statusSince, expandedLogGroups, toggleLogGroup, setStatus } =
    useActionPlanTableCtx();
  const firstSeenIso = firstSeen[row.id];
  const statusSinceIso = statusSince[row.id];
  const logGroup = row._logGroup;
  const handleStatusChange = useCallback(
    (next: ActionPlanStatus) => setStatus(row.id, next),
    [setStatus, row.id],
  );
  const handleToggleGroup = useCallback(
    () => logGroup && toggleLogGroup(logGroup.key),
    [logGroup, toggleLogGroup],
  );

  if (logGroup?.role === 'header') {
    const isOpen = expandedLogGroups.has(logGroup.key);

    return (
      <div className="flex flex-col gap-1.5 leading-snug">
        <span className="font-medium">{row.actionDescription}</span>
        <button
          type="button"
          onClick={handleToggleGroup}
          className="inline-flex items-center gap-1 self-start rounded border border-violet-300 bg-violet-50 px-1.5 py-0.5 text-[12px] font-medium text-violet-800 hover:bg-violet-100 cursor-pointer transition-colors"
        >
          <span aria-hidden className="text-[10px] leading-none">
            {isOpen ? '▼' : '▶'}
          </span>
          <span>
            {logGroup.size} циклов · {isOpen ? 'свернуть' : 'раскрыть'}
          </span>
        </button>
        {statusSinceIso && (
          <div className="text-[12px] text-gray-700">
            Последний: {formatStatusDate(statusSinceIso)}
          </div>
        )}
      </div>
    );
  }

  const info = formatFirstSeen(firstSeenIso);
  const isDone = row.status === 'done';
  const isDeleted = row.status === 'deleted';
  // «В работе» — только после выбора активного статуса; для 'new' прочерк,
  // для 'done' строка скрыта. День переключения = 1 дн.
  const isActiveStatus =
    row.status === 'in_progress' || row.status === 'postponed' || row.status === 'pending';
  let workDays: number | null = null;

  if (isActiveStatus && statusSinceIso) {
    const t = new Date(statusSinceIso);

    if (!Number.isNaN(t.getTime())) {
      workDays = Math.max(1, Math.floor((Date.now() - t.getTime()) / MS_IN_DAY) + 1);
    }
  }

  const showWorkLine = row.status !== 'done';

  return (
    <div className="flex flex-col gap-1 leading-snug">
      <span className="font-medium">{row.actionDescription}</span>
      {info && (
        <div className="text-[11px] text-gray-700">
          <div>Появилась: {info.dateStr}</div>
          {showWorkLine && (
            <div>
              В работе:{' '}
              {workDays != null ? (
                <>
                  <span className="mr-1">{workEmoji(workDays)}</span>
                  {workDays} дн.
                </>
              ) : (
                '—'
              )}
            </div>
          )}
        </div>
      )}
      <div className="mt-1">
        <StatusSelect value={row.status} onChange={handleStatusChange} />
      </div>
      {(isDone || isDeleted) && statusSinceIso && (
        <div className="text-[11px] text-gray-700 mt-0.5">
          {isDone ? 'Дата выполнения: ' : 'Дата удаления: '}
          {formatStatusDate(statusSinceIso)}
        </div>
      )}
    </div>
  );
};

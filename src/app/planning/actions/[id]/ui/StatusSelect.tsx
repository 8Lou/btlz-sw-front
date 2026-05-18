import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import type { ActionPlanStatus } from '../model/action-plan.types';

interface Props {
  value: ActionPlanStatus;
  onChange: (next: ActionPlanStatus) => void;
}

type UserStatus = Exclude<ActionPlanStatus, 'deleted'>;

const STATUS_ORDER: UserStatus[] = ['new', 'in_progress', 'done', 'postponed', 'pending'];

const STATUS_LABEL: Record<ActionPlanStatus, string> = {
  new: 'Новая',
  in_progress: 'В работе',
  done: 'Сделано',
  postponed: 'Отложено',
  pending: 'Ожидание',
  deleted: 'Удалено',
};

const STATUS_TONE: Record<UserStatus, string> = {
  new: 'bg-gray-100 text-gray-800 border-gray-300',
  in_progress: 'bg-blue-100 text-blue-800 border-blue-300',
  done: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  postponed: 'bg-amber-100 text-amber-800 border-amber-300',
  pending: 'bg-violet-100 text-violet-800 border-violet-300',
};

export const StatusSelect = ({ value, onChange }: Props) => {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open && !confirming) return;

    function onDocClick(e: MouseEvent) {
      if (!wrapperRef.current) return;

      if (!wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
        setConfirming(false);
      }
    }
    document.addEventListener('mousedown', onDocClick);

    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open, confirming]);

  const currentLabel = STATUS_LABEL[value];
  const currentTone =
    value === 'deleted'
      ? 'bg-rose-100 text-rose-800 border-rose-300'
      : STATUS_TONE[value as UserStatus];

  return (
    <div ref={wrapperRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={clsx(
          'flex items-center gap-1 rounded border px-2 py-0.5 text-[12px] font-medium cursor-pointer transition-colors',
          currentTone,
        )}
      >
        <span>{currentLabel}</span>
        <span className="text-[10px] opacity-70">▾</span>
      </button>
      {open && (
        <div className="absolute left-0 top-full mt-1 z-20 rounded border border-gray-300 bg-white shadow-md py-1 min-w-[140px]">
          {STATUS_ORDER.map((s) => {
            const active = value === s;

            return (
              <button
                key={s}
                type="button"
                onClick={() => {
                  onChange(s);
                  setOpen(false);
                }}
                className={clsx(
                  'flex w-full items-center gap-1.5 px-2 py-1 text-left text-[13px] cursor-pointer transition-colors',
                  active
                    ? 'bg-gray-50 font-medium text-gray-900'
                    : 'text-gray-700 hover:bg-gray-50',
                )}
              >
                <span className="inline-block w-3 text-[11px]">{active ? '✓' : ''}</span>
                <span>{STATUS_LABEL[s]}</span>
              </button>
            );
          })}
          <div className="my-1 border-t border-gray-200" />
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="flex w-full items-center gap-1.5 px-2 py-1 text-left text-[13px] text-rose-600 hover:bg-rose-50 cursor-pointer"
          >
            <span className="inline-block w-3" />
            <span>Удалить</span>
          </button>
          {confirming && (
            <div className="mx-2 my-1 flex items-center gap-1 rounded border border-gray-300 bg-white px-2 py-1 shadow-sm whitespace-nowrap">
              <span className="text-[12px] text-gray-800">Удалить?</span>
              <button
                type="button"
                onClick={() => {
                  setConfirming(false);
                  setOpen(false);
                  onChange('deleted');
                }}
                className="rounded bg-rose-600 px-2 py-0.5 text-[12px] text-white hover:bg-rose-700 cursor-pointer"
              >
                Да
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="rounded px-2 py-0.5 text-[12px] text-gray-700 hover:bg-gray-100 cursor-pointer"
              >
                Нет
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

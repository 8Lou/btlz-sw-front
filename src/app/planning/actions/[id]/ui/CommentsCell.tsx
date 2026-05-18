import { useState } from 'react';
import clsx from 'clsx';
import type { TaskComment } from '../model/useTaskComments';

interface Props {
  comments: TaskComment[];
  onAdd: (text: string) => void;
  onUpdate: (commentId: string, text: string) => void;
  onRemove: (commentId: string) => void;
}

function formatDate(iso: string): string {
  const d = new Date(iso);

  if (Number.isNaN(d.getTime())) return '';

  return d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' });
}

export const CommentsCell = ({ comments, onAdd, onUpdate, onRemove }: Props) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState('');

  return (
    <div className="flex flex-col gap-1.5 text-[12px] leading-snug">
      {comments.length === 0 && !adding && (
        <span className="text-gray-500 italic">Нет комментариев</span>
      )}
      {comments.map((c) => (
        <div key={c.id}>
          {editingId === c.id ? (
            <div className="flex flex-col gap-1">
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                rows={2}
                autoFocus
                className="w-full rounded border border-gray-300 px-1.5 py-1 text-[12px] focus:outline-none focus:ring-1 focus:ring-primary-300"
              />
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    onUpdate(c.id, editText);
                    setEditingId(null);
                  }}
                  className="rounded bg-primary-600 px-2 py-0.5 text-[11px] text-white hover:bg-primary-700 cursor-pointer"
                >
                  Сохранить
                </button>
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="rounded px-2 py-0.5 text-[11px] text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  Отмена
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onRemove(c.id);
                    setEditingId(null);
                  }}
                  className="ml-auto rounded px-2 py-0.5 text-[11px] text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  Удалить
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setEditingId(c.id);
                setEditText(c.text);
              }}
              className="block w-full text-left rounded px-1 py-0.5 hover:bg-gray-100 cursor-pointer"
            >
              <span className="text-gray-500">{formatDate(c.date)}:</span>{' '}
              <span className="text-gray-900">{c.text}</span>
            </button>
          )}
        </div>
      ))}
      {adding ? (
        <div className="flex flex-col gap-1">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Новый комментарий..."
            rows={2}
            autoFocus
            className="w-full rounded border border-gray-300 px-1.5 py-1 text-[12px] focus:outline-none focus:ring-1 focus:ring-primary-300"
          />
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={!draft.trim()}
              onClick={() => {
                if (!draft.trim()) return;

                onAdd(draft);
                setDraft('');
                setAdding(false);
              }}
              className={clsx(
                'rounded px-2 py-0.5 text-[11px] text-white',
                draft.trim()
                  ? 'bg-primary-600 hover:bg-primary-700 cursor-pointer'
                  : 'bg-gray-300 cursor-not-allowed',
              )}
            >
              Добавить
            </button>
            <button
              type="button"
              onClick={() => {
                setDraft('');
                setAdding(false);
              }}
              className="rounded px-2 py-0.5 text-[11px] text-gray-700 hover:bg-gray-100 cursor-pointer"
            >
              Отмена
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="self-start rounded px-1 py-0.5 text-[11px] text-primary-600 hover:bg-primary-50 cursor-pointer"
        >
          + Добавить
        </button>
      )}
    </div>
  );
};

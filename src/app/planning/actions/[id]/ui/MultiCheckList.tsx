'use client';

import { useMemo, useState } from 'react';
import clsx from 'clsx';
import { Button } from '@/shared/ui/button';

export interface MultiCheckOption<T extends string = string> {
  value: T;
  label: string;
  hint?: string;
}

interface Props<T extends string> {
  options: MultiCheckOption<T>[];
  value: T[];
  searchable?: boolean;
  onApply: (next: T[]) => void;
  onClose: () => void;
  emptyText?: string;
}

export const MultiCheckList = <T extends string>({
  options,
  value,
  searchable = false,
  onApply,
  onClose,
  emptyText = 'Нет вариантов',
}: Props<T>) => {
  const [draft, setDraft] = useState<Set<T>>(new Set(value));
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    if (!searchable || !query.trim()) return options;

    const q = query.trim().toLowerCase();

    return options.filter(
      (o) => o.label.toLowerCase().includes(q) || (o.hint?.toLowerCase().includes(q) ?? false),
    );
  }, [options, searchable, query]);

  const toggle = (val: T) => {
    setDraft((prev) => {
      const next = new Set(prev);

      if (next.has(val)) next.delete(val);
      else next.add(val);

      return next;
    });
  };

  const allSelected = filtered.length > 0 && filtered.every((o) => draft.has(o.value));
  const toggleAll = () => {
    setDraft((prev) => {
      const next = new Set(prev);

      if (allSelected) {
        for (const o of filtered) next.delete(o.value);
      } else {
        for (const o of filtered) next.add(o.value);
      }

      return next;
    });
  };

  const handleApply = () => {
    onApply(Array.from(draft));
    onClose();
  };
  const handleReset = () => {
    setDraft(new Set());
    onApply([]);
    onClose();
  };

  return (
    <div className="w-72 bg-white rounded-md shadow-lg border border-gray-300 flex flex-col">
      {searchable && (
        <div className="px-3 pt-3 pb-2 border-b border-gray-200">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск…"
            className="w-full rounded border border-gray-300 px-2 py-1 text-[13px] focus:outline-none focus:ring-1 focus:ring-primary-300"
          />
        </div>
      )}
      <div className="px-3 py-1.5 border-b border-gray-200 flex items-center justify-between">
        <button
          type="button"
          onClick={toggleAll}
          className="text-[12px] text-primary-600 hover:underline"
        >
          {allSelected ? 'Снять все' : 'Выбрать все'}
        </button>
        <span className="text-[12px] text-gray-600">Выбрано: {draft.size}</span>
      </div>
      <ul className="max-h-60 overflow-auto py-1">
        {filtered.length === 0 ? (
          <li className="px-3 py-2 text-[12px] text-gray-500">{emptyText}</li>
        ) : (
          filtered.map((o) => {
            const checked = draft.has(o.value);

            return (
              <li key={o.value}>
                <label
                  className={clsx(
                    'flex items-center gap-2 px-3 py-1.5 cursor-pointer hover:bg-gray-50',
                    checked && 'bg-primary-50',
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggle(o.value)}
                    className="h-3.5 w-3.5"
                  />
                  <span className="text-[13px] text-gray-900 leading-tight flex-1 truncate">
                    {o.label}
                  </span>
                  {o.hint && (
                    <span className="text-[11px] text-gray-600 whitespace-nowrap">{o.hint}</span>
                  )}
                </label>
              </li>
            );
          })
        )}
      </ul>
      <div className="px-3 py-2 border-t border-gray-200 flex gap-2 justify-end">
        <Button type="button" variant="outline" size="sm" onClick={handleReset}>
          Сбросить
        </Button>
        <Button type="button" variant="primary" size="sm" onClick={handleApply}>
          Применить
        </Button>
      </div>
    </div>
  );
};

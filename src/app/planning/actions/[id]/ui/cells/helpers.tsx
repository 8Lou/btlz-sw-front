import React from 'react';
import { useState } from 'react';
import clsx from 'clsx';
import { formatCurrencyRubNullable } from '@/utils/format';
import { MS_IN_DAY } from '../../model/action-plan.types';

export function formatRub(value: number | null): string {
  if (value == null) return '—';

  return formatCurrencyRubNullable(value, 0, 0) ?? '—';
}

// Дата первого появления задачи + сколько дней прошло (для индикатора давности).
export function formatFirstSeen(iso: string | undefined): { dateStr: string; days: number } | null {
  if (!iso) return null;

  const t = new Date(iso);

  if (Number.isNaN(t.getTime())) return null;

  const days = Math.floor((Date.now() - t.getTime()) / MS_IN_DAY);
  const dateStr = t.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
  });

  return { dateStr, days };
}

// Эмодзи-индикатор «сколько задача в работе».
export function workEmoji(days: number): string {
  if (days <= 1) return '🟢';

  if (days === 2) return '🟡';

  if (days === 3) return '🟠';

  if (days <= 13) return '😌';

  if (days <= 20) return '🙂‍↕️';

  if (days <= 29) return '😖';

  return '😫';
}

const CopyableChip = ({ text }: { text: string }) => {
  const [copied, setCopied] = useState(false);
  const handleClick = async () => {
    // text приходит вместе с кавычками — копируем только содержимое.
    const inner = text.replace(/^«|»$/g, '');

    try {
      await navigator.clipboard.writeText(inner);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      // ignore
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      title={copied ? 'Скопировано' : 'Скопировать'}
      className={clsx(
        'inline rounded px-1 font-medium cursor-pointer transition-colors',
        copied ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800 hover:bg-blue-200',
      )}
    >
      {text}
    </button>
  );
};

// Подсвечивает кластер/контекст в кавычках «…» синим фоном и делает кликабельным
// (копирует содержимое в буфер обмена). Также поддерживает markdown-ссылки
// вида [label](https://...) — рендерит как <a> в новой вкладке.
export function renderGoal(goal: string): React.ReactNode {
  const parts = goal.split(/(«[^»]+»|\[[^\]]+\]\([^)]+\))/);

  return parts.map((part, i) => {
    const key = `${i}:${part}`;

    if (part.startsWith('«') && part.endsWith('»')) {
      return <CopyableChip key={key} text={part} />;
    }

    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);

    if (linkMatch) {
      return (
        <a
          key={key}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 underline hover:text-blue-800"
        >
          {linkMatch[1]}
        </a>
      );
    }

    return <span key={key}>{part}</span>;
  });
}

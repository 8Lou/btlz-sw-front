'use client';

import { AlertCircle } from '@/icons';
import { formatCurrencyRubNullable, formatFractionPercentNullable } from '@/utils/format';

export const MetricLine = ({
  label,
  value,
  alert,
}: {
  label: string;
  value: string;
  alert?: boolean;
}) => (
  <div className="flex items-baseline justify-between gap-3 text-xs leading-tight">
    <span className="text-gray-600">{label}</span>
    <span
      className={
        alert
          ? 'text-danger-700 font-semibold tabular-nums'
          : 'text-gray-900 font-medium tabular-nums'
      }
    >
      {value}
    </span>
  </div>
);

export const ClusterLink = ({
  text,
  onClick,
}: {
  text: string;
  onClick: (text: string) => void;
}) => {
  const handleClick = () => onClick(text);

  return (
    <button
      type="button"
      onClick={handleClick}
      className="text-sm font-medium leading-snug text-primary-600 hover:text-primary-700 underline underline-offset-2 cursor-pointer text-left"
    >
      «{text}»
    </button>
  );
};

export const SalesShareWarning = () => (
  <div className="flex items-start gap-2 rounded-md bg-yellow-150 px-2 py-1.5 text-xs leading-snug text-yellow-900">
    <AlertCircle width={14} height={14} color="currentColor" className="shrink-0 mt-0.5" />
    <span>
      Кластер даёт &gt;30% заказов SKU — при исключении можно потерять существенный объём продаж.
    </span>
  </div>
);

export const CpmRaiseAction = ({
  increase,
  suggestedCpm,
}: {
  increase: number;
  suggestedCpm: number | null;
}) => (
  <div className="flex items-center justify-between gap-3 rounded-md bg-mint-100 px-2.5 py-1.5 text-xs font-semibold text-emerald-800">
    <span>Поднять ставку CPM</span>
    <span className="tabular-nums">
      {`+${formatFractionPercentNullable(increase, 0)}`}
      {suggestedCpm !== null && ` → ${formatCurrencyRubNullable(suggestedCpm, 0)}`}
    </span>
  </div>
);

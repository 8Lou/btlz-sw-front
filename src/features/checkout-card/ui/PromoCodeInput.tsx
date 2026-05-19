'use client';

import clsx from 'clsx';
import { useEffect, useState } from 'react';

import type { PromoCode } from '@/entities/billing-promo';
import { useValidatePromo } from '@/entities/billing-promo';
import { formatCurrencyRub } from '@/utils/format';

interface Props {
  value: string;
  onChange: (value: string) => void;
  onApply: (promo: PromoCode) => void;
  onClear: () => void;
  cabinetId: string;
}

type Feedback =
  | { kind: 'success'; promo: PromoCode }
  | { kind: 'error'; message: string }
  | null;

export const PromoCodeInput = ({ value, onChange, onApply, onClear, cabinetId }: Props) => {
  const validateMutation = useValidatePromo();
  const [feedback, setFeedback] = useState<Feedback>(null);

  useEffect(() => {
    setFeedback(null);
  }, [value]);

  const handleApply = () => {
    const code = value.trim();

    validateMutation.mutate(
      { code, cabinetId },
      {
        onSuccess: (res) => {
          if (res.valid && res.promo) {
            setFeedback({ kind: 'success', promo: res.promo });
            onApply(res.promo);
            return;
          }

          setFeedback({ kind: 'error', message: res.error ?? 'Промокод не найден' });
        },
        onError: (err) => {
          const message = err instanceof Error ? err.message : 'Не удалось проверить промокод';
          setFeedback({ kind: 'error', message });
        },
      },
    );
  };

  const handleClear = () => {
    setFeedback(null);
    onClear();
    onChange('');
  };

  const applyDisabled = value.trim() === '' || validateMutation.isPending;

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Промокод"
          autoComplete="off"
          className="min-w-0 flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
        />
        <button
          type="button"
          disabled={applyDisabled}
          onClick={handleApply}
          className={clsx(
            'shrink-0 rounded-lg px-3 py-2 text-sm font-semibold',
            { 'bg-primary-500 text-white hover:bg-primary-600': !applyDisabled },
            { 'cursor-not-allowed bg-gray-200 text-gray-500': applyDisabled },
          )}
        >
          {validateMutation.isPending ? '…' : 'Применить'}
        </button>
        <button
          type="button"
          aria-label="Удалить промокод"
          onClick={handleClear}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50"
        >
          ×
        </button>
      </div>
      {feedback?.kind === 'success' ? (
        <p
          className={clsx(
            'rounded-lg px-3 py-2 text-sm',
            'bg-success-light text-gray-800',
          )}
        >
          Промокод {feedback.promo.code} применён:{' '}
          {feedback.promo.discountType === 'percent'
            ? `${feedback.promo.discountValue}%`
            : formatCurrencyRub(feedback.promo.discountValue)}
        </p>
      ) : null}
      {feedback?.kind === 'error' ? (
        <p className={clsx('rounded-lg px-3 py-2 text-sm', 'bg-danger-light text-danger-900')}>
          {feedback.message}
        </p>
      ) : null}
    </div>
  );
};

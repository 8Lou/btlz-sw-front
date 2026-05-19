'use client';

import { useEffect, useState } from 'react';
import clsx from 'clsx';
import type { BillingCabinet } from '@/entities/cabinet';
import { useCancelSubscription, type CancelReason } from '@/entities/billing-subscription';
import Modal from '@/shared/ui/modal/Modal';

const MODAL_STEP_WARNING = 1;
const MODAL_STEP_REASONS = 2;

const OTHER_REASON_MAX_LENGTH = 2000;
const TEXTAREA_ROWS = 4;

interface CancelReasonOption {
  reason: CancelReason;
  label: string;
}

const CANCEL_REASON_OPTIONS: CancelReasonOption[] = [
  { reason: 'too_expensive', label: 'Слишком дорого' },
  { reason: 'found_alternative', label: 'Нашёл альтернативу' },
  { reason: 'rarely_used', label: 'Пользуюсь редко' },
  { reason: 'switching_to_invoice', label: 'Перехожу на оплату по счёту' },
  { reason: 'other', label: 'Другая причина' },
];

const WARNING_COPY =
  'После отмены данные перестанут загружаться, аналитика приостановится. Подписка сохранит доступ до конца оплаченного периода, автопродление будет отключено.';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  cabinet: BillingCabinet;
}

const footerButtonClass =
  'rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60';

export const CancelSubscriptionModal = ({ isOpen, onClose, cabinet }: Props) => {
  const [step, setStep] = useState(MODAL_STEP_WARNING);
  const [reason, setReason] = useState<CancelReason>('too_expensive');
  const [comment, setComment] = useState('');
  const [errorText, setErrorText] = useState<string | null>(null);

  const cancelSubscription = useCancelSubscription();

  useEffect(() => {
    if (!isOpen) {
      setStep(MODAL_STEP_WARNING);
      setReason('too_expensive');
      setComment('');
      setErrorText(null);
    }
  }, [isOpen]);

  const handleBack = () => {
    if (step === MODAL_STEP_REASONS) {
      setStep(MODAL_STEP_WARNING);
      return;
    }

    onClose();
  };

  const handleNext = () => {
    setStep(MODAL_STEP_REASONS);
  };

  const handleSubmit = async () => {
    setErrorText(null);

    try {
      await cancelSubscription.mutateAsync({
        cabinet_id: cabinet.id,
        reason,
        ...(reason === 'other' ? { comment: comment.trim() } : {}),
      });

      onClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Не удалось отменить подписку';

      setErrorText(message);
    }
  };

  const submitDisabled =
    cancelSubscription.isPending || (reason === 'other' && comment.trim() === '');

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Отмена подписки"
      xVisible
      closeOnOverlayClick
      size="md"
      contentClassName="p-5"
    >
      {step === MODAL_STEP_WARNING ? (
        <div className="space-y-5">
          <p className="text-sm leading-relaxed text-gray-800">{WARNING_COPY}</p>
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={handleBack}
              className={clsx(footerButtonClass, 'border border-gray-300 bg-white text-gray-800 hover:bg-gray-50')}
            >
              Вернуться
            </button>
            <button
              type="button"
              onClick={handleNext}
              className={clsx(footerButtonClass, 'bg-primary-500 text-white hover:bg-primary-600')}
            >
              Да, отменить
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <fieldset>
            <legend className="mb-3 text-sm font-medium text-gray-900">Почему отменяете?</legend>
            <ul className="space-y-2">
              {CANCEL_REASON_OPTIONS.map((opt) => (
                <li key={opt.reason}>
                  <label className="flex cursor-pointer items-start gap-2 text-sm text-gray-800">
                    <input
                      type="radio"
                      name="cancel-reason"
                      className="mt-1"
                      checked={reason === opt.reason}
                      onChange={() => setReason(opt.reason)}
                    />
                    <span>{opt.label}</span>
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>

          {reason === 'other' && (
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-gray-900">Комментарий</span>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value.slice(0, OTHER_REASON_MAX_LENGTH))}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                rows={TEXTAREA_ROWS}
              />
            </label>
          )}

          {errorText && <p className="text-sm text-danger-700">{errorText}</p>}

          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={handleBack}
              disabled={cancelSubscription.isPending}
              className={clsx(footerButtonClass, 'border border-gray-300 bg-white text-gray-800 hover:bg-gray-50')}
            >
              Вернуться
            </button>
            <button
              type="button"
              onClick={() => void handleSubmit()}
              disabled={submitDisabled}
              className={clsx(
                footerButtonClass,
                'bg-danger-600 text-white hover:bg-danger-700 disabled:hover:bg-danger-600',
              )}
            >
              {cancelSubscription.isPending ? 'Отправка…' : 'Отменить подписку'}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
};

'use client';

import type { BillingCabinet } from '@/entities/cabinet';
import type { CancelReason } from '@/entities/billing-subscription';
import Button from '@/shared/ui/button/Button';
import Modal from '@/shared/ui/modal/Modal';

import {
  MODAL_STEP_WARNING,
  OTHER_REASON_MAX_LENGTH,
  useCancelSubscriptionForm,
} from '../model/useCancelSubscriptionForm';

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
  'Текущая подписка останется активной до даты окончания — доступ и данные сохранятся. После этой даты автоматическое списание не произойдёт; для продолжения работы нужно оформить новую подписку.';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  cabinet: BillingCabinet;
}

export const CancelSubscriptionModal = ({ isOpen, onClose, cabinet }: Props) => {
  const {
    step,
    reason,
    comment,
    errorText,
    isPending,
    submitDisabled,
    handleBack,
    handleNext,
    handleReasonChange,
    handleCommentChange,
    handleConfirmCancelClick,
  } = useCancelSubscriptionForm({ isOpen, cabinetId: cabinet.id, onClose });

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Отключение автопродления"
      xVisible
      closeOnOverlayClick
      size="md"
      contentClassName="p-5"
    >
      {step === MODAL_STEP_WARNING ? (
        <div className="space-y-5">
          <p className="text-sm leading-relaxed text-gray-800">{WARNING_COPY}</p>
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={handleBack}>
              Вернуться
            </Button>
            <Button type="button" variant="primary" size="sm" onClick={handleNext}>
              Да, отключить
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <fieldset>
            <legend className="mb-3 text-sm font-medium text-gray-900">Почему отключаете?</legend>
            <ul className="space-y-2">
              {CANCEL_REASON_OPTIONS.map((opt) => (
                <li key={opt.reason}>
                  <label className="flex cursor-pointer items-start gap-2 text-sm text-gray-800">
                    <input
                      type="radio"
                      name="cancel-reason"
                      className="mt-1"
                      value={opt.reason}
                      checked={reason === opt.reason}
                      onChange={handleReasonChange}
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
                onChange={handleCommentChange}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                rows={TEXTAREA_ROWS}
                maxLength={OTHER_REASON_MAX_LENGTH}
              />
            </label>
          )}

          {errorText && <p className="text-sm text-danger-700">{errorText}</p>}

          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleBack}
              disabled={isPending}
            >
              Вернуться
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              loading={isPending}
              disabled={submitDisabled}
              onClick={handleConfirmCancelClick}
              className="bg-danger-600! hover:bg-danger-700! active:bg-danger-700! focus-visible:outline-danger-600!"
            >
              Отключить автопродление
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
};

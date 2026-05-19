'use client';

import { useCallback, useEffect, useState, type ChangeEvent } from 'react';

import { useCancelSubscription, type CancelReason } from '@/entities/billing-subscription';

export const MODAL_STEP_WARNING = 1;
export const MODAL_STEP_REASONS = 2;

export const OTHER_REASON_MAX_LENGTH = 2000;

interface UseCancelSubscriptionFormParams {
  isOpen: boolean;
  cabinetId: string;
  onClose: () => void;
}

interface UseCancelSubscriptionFormResult {
  step: number;
  reason: CancelReason;
  comment: string;
  errorText: string | null;
  isPending: boolean;
  submitDisabled: boolean;
  handleBack: () => void;
  handleNext: () => void;
  handleReasonChange: (event: ChangeEvent<HTMLInputElement>) => void;
  handleCommentChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  handleConfirmCancelClick: () => void;
}

export function useCancelSubscriptionForm({
  isOpen,
  cabinetId,
  onClose,
}: UseCancelSubscriptionFormParams): UseCancelSubscriptionFormResult {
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

  const handleBack = useCallback(() => {
    if (step === MODAL_STEP_REASONS) {
      setStep(MODAL_STEP_WARNING);

      return;
    }

    onClose();
  }, [step, onClose]);

  const handleNext = useCallback(() => {
    setStep(MODAL_STEP_REASONS);
  }, []);

  const handleReasonChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setReason(event.currentTarget.value as CancelReason);
  }, []);

  const handleCommentChange = useCallback((event: ChangeEvent<HTMLTextAreaElement>) => {
    setComment(event.currentTarget.value.slice(0, OTHER_REASON_MAX_LENGTH));
  }, []);

  const handleSubmit = useCallback(async () => {
    setErrorText(null);

    try {
      await cancelSubscription.mutateAsync({
        cabinet_id: cabinetId,
        reason,
        ...(reason === 'other' ? { comment: comment.trim() } : {}),
      });

      onClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Не удалось отменить подписку';

      setErrorText(message);
    }
  }, [cabinetId, reason, comment, cancelSubscription, onClose]);

  const handleConfirmCancelClick = useCallback(() => {
    void handleSubmit();
  }, [handleSubmit]);

  const submitDisabled =
    cancelSubscription.isPending || (reason === 'other' && comment.trim() === '');

  return {
    step,
    reason,
    comment,
    errorText,
    isPending: cancelSubscription.isPending,
    submitDisabled,
    handleBack,
    handleNext,
    handleReasonChange,
    handleCommentChange,
    handleConfirmCancelClick,
  };
}

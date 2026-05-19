'use client';

import { useCallback, useState } from 'react';
import type { BillingCabinet } from '@/entities/cabinet';

import { CancelSubscriptionModal } from './CancelSubscriptionModal';

interface Props {
  cabinet: BillingCabinet;
}

const dangerButtonClass =
  'rounded-lg border border-danger-300 bg-white px-4 py-2 text-sm font-medium text-danger-700 transition-colors hover:bg-danger-50';

export const CancelButton = ({ cabinet }: Props) => {
  const [open, setOpen] = useState(false);
  const sub = cabinet.activeSubscription;

  const handleOpen = useCallback(() => {
    setOpen(true);
  }, []);

  const handleClose = useCallback(() => {
    setOpen(false);
  }, []);

  const isCancellable =
    sub !== null &&
    sub.status === 'active' &&
    sub.recurrent_enabled &&
    sub.cancelled_at === null;

  if (!isCancellable) return null;

  return (
    <>
      <button type="button" onClick={handleOpen} className={dangerButtonClass}>
        Отменить подписку
      </button>
      <CancelSubscriptionModal isOpen={open} onClose={handleClose} cabinet={cabinet} />
    </>
  );
};

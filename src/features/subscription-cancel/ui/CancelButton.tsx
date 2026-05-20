'use client';

import { useCallback, useState } from 'react';
import clsx from 'clsx';
import type { BillingCabinet } from '@/entities/cabinet';

import { CancelSubscriptionModal } from './CancelSubscriptionModal';

interface Props {
  cabinet: BillingCabinet;
  variant?: 'button' | 'link';
}

const dangerButtonClass =
  'rounded-lg border border-danger-300 bg-white px-4 py-2 text-sm font-medium text-danger-700 transition-colors hover:bg-danger-50';

const linkButtonClass =
  'shrink-0 text-[13px] text-gray-500 underline-offset-2 transition-colors hover:text-danger hover:underline';

export const CancelButton = ({ cabinet, variant = 'button' }: Props) => {
  const [open, setOpen] = useState(false);
  const sub = cabinet.activeSubscription;

  const handleOpen = useCallback(() => {
    setOpen(true);
  }, []);

  const handleClose = useCallback(() => {
    setOpen(false);
  }, []);

  const isCancellable =
    sub !== null && sub.status === 'active' && sub.recurrent_enabled && sub.cancelled_at === null;

  if (!isCancellable) return null;

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className={clsx(variant === 'link' ? linkButtonClass : dangerButtonClass)}
      >
        Отключить автопродление
      </button>
      <CancelSubscriptionModal isOpen={open} onClose={handleClose} cabinet={cabinet} />
    </>
  );
};

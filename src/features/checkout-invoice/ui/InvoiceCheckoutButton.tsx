'use client';

import clsx from 'clsx';
import { useState } from 'react';

import type { BillingCabinet } from '@/entities/cabinet';
import type { PromoCode } from '@/entities/billing-promo';
import type { CabinetConfig } from '@/entities/tariff';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import {
  CHECKOUT_BLOCKED_TOOLTIP,
  type CheckoutBlockReason,
} from '@/widgets/tariff-page/ui/CheckoutGuard';

import { InvoiceModal } from './InvoiceModal';

interface Props {
  draft: CabinetConfig;
  cabinet: BillingCabinet;
  eligible: boolean;
  blockReason: CheckoutBlockReason;
  workspaceId?: string;
  appliedPromo: PromoCode | null;
}

export const InvoiceCheckoutButton = ({
  draft,
  cabinet,
  eligible,
  blockReason,
  workspaceId,
  appliedPromo,
}: Props) => {
  const [open, setOpen] = useState(false);

  const disabled = !eligible;

  const handleOpen = () => {
    setOpen(true);
  };

  const button = (
    // TODO: Использовать shared/Button
    <button
      type="button"
      disabled={disabled}
      onClick={handleOpen}
      className={clsx(
        'w-full rounded-lg bg-primary-500 px-4 py-2.5 text-sm font-semibold text-white',
        { 'cursor-not-allowed opacity-60': disabled },
        { 'hover:bg-primary-600': !disabled },
      )}
    >
      Продолжить
    </button>
  );

  return (
    <>
      {!eligible && blockReason ? (
        <InfoTooltip text={CHECKOUT_BLOCKED_TOOLTIP[blockReason]} delay={400} position="top">
          <span className="block w-full">{button}</span>
        </InfoTooltip>
      ) : (
        button
      )}
      <InvoiceModal
        isOpen={open}
        onClose={() => setOpen(false)}
        draft={draft}
        cabinet={cabinet}
        appliedPromo={appliedPromo}
        workspaceId={workspaceId}
      />
    </>
  );
};

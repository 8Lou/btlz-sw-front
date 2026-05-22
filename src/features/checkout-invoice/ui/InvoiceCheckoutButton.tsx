'use client';

import { useState } from 'react';

import type { BillingCabinet } from '@/entities/cabinet';
import type { PromoCode } from '@/entities/billing-promo';
import type { CabinetConfig } from '@/entities/tariff';
import { Button } from '@/shared/ui/button';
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

  const handleClose = () => {
    setOpen(false);
  };

  const button = (
    <Button
      fullWidth
      variant="primary"
      className="font-semibold"
      disabled={disabled}
      onClick={handleOpen}
    >
      Продолжить
    </Button>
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
        onClose={handleClose}
        draft={draft}
        cabinet={cabinet}
        appliedPromo={appliedPromo}
        workspaceId={workspaceId}
      />
    </>
  );
};

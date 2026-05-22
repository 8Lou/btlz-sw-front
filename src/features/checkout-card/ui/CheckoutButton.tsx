'use client';

import type { BillingCabinet } from '@/entities/cabinet';
import type { PromoCode } from '@/entities/billing-promo';
import type { CabinetConfig } from '@/entities/tariff';
import { InvoiceCheckoutButton } from '@/features/checkout-invoice/ui/InvoiceCheckoutButton';
import type { CheckoutBlockReason } from '@/widgets/tariff-page/ui/CheckoutGuard';

import { CardCheckoutButton } from './CardCheckoutButton';
import type { CheckoutPaymentMethod } from './PaymentMethodPicker';

interface Props {
  draft: CabinetConfig;
  cabinet: BillingCabinet;
  eligible: boolean;
  blockReason: CheckoutBlockReason;
  paymentMethod: CheckoutPaymentMethod;
  workspaceId?: string;
  appliedPromo: PromoCode | null;
}

export const CheckoutButton = ({
  draft,
  cabinet,
  eligible,
  blockReason,
  paymentMethod,
  workspaceId,
  appliedPromo,
}: Props) => {
  if (paymentMethod === 'invoice') {
    return (
      <InvoiceCheckoutButton
        draft={draft}
        cabinet={cabinet}
        eligible={eligible}
        blockReason={blockReason}
        workspaceId={workspaceId}
        appliedPromo={appliedPromo}
      />
    );
  }

  return (
    <CardCheckoutButton
      draft={draft}
      cabinet={cabinet}
      eligible={eligible}
      blockReason={blockReason}
      workspaceId={workspaceId}
      appliedPromo={appliedPromo}
    />
  );
};

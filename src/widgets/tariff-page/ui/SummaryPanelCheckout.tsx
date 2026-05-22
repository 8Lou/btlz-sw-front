'use client';

import { useState } from 'react';
import type { BillingCabinet } from '@/entities/cabinet';
import type { PromoCode } from '@/entities/billing-promo';
import type { CabinetConfig } from '@/entities/tariff';
import { CheckoutButton } from '@/features/checkout-card/ui/CheckoutButton';
import {
  PaymentMethodPicker,
  type CheckoutPaymentMethod,
} from '@/features/checkout-card/ui/PaymentMethodPicker';
import { formatCurrencyRub } from '@/utils/format';
import type { CheckoutBlockReason } from './CheckoutGuard';

interface Props {
  draft: CabinetConfig;
  cabinet: BillingCabinet;
  totalLabel: string;
  displaySubtotal: number;
  eligible: boolean;
  blockReason: CheckoutBlockReason;
  workspaceId?: string;
  appliedPromo: PromoCode | null;
}

export const SummaryPanelCheckout = ({
  draft,
  cabinet,
  totalLabel,
  displaySubtotal,
  eligible,
  blockReason,
  workspaceId,
  appliedPromo,
}: Props) => {
  const [paymentMethod, setPaymentMethod] = useState<CheckoutPaymentMethod>('card');

  const handlePaymentMethodChange = (method: CheckoutPaymentMethod) => {
    setPaymentMethod(method);
  };

  return (
    <div className="space-y-4 border-t border-gray-200 pt-4">
      <div className="flex items-start justify-between gap-4 text-base font-semibold text-gray-900">
        <span>{totalLabel}</span>
        <span className="shrink-0 tabular-nums">{formatCurrencyRub(displaySubtotal)}</span>
      </div>
      <PaymentMethodPicker value={paymentMethod} onChange={handlePaymentMethodChange} />
      <CheckoutButton
        draft={draft}
        cabinet={cabinet}
        eligible={eligible}
        blockReason={blockReason}
        paymentMethod={paymentMethod}
        workspaceId={workspaceId}
        appliedPromo={appliedPromo}
      />
    </div>
  );
};

'use client';

import { useCreateOrder } from '@/entities/billing-order';
import type { BillingCabinet } from '@/entities/cabinet';
import type { PromoCode } from '@/entities/billing-promo';
import type { CabinetConfig } from '@/entities/tariff';
import { InvoiceCheckoutButton } from '@/features/checkout-invoice/ui/InvoiceCheckoutButton';
import { Button } from '@/shared/ui/button';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import {
  CHECKOUT_BLOCKED_TOOLTIP,
  type CheckoutBlockReason,
} from '@/widgets/tariff-page/ui/CheckoutGuard';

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
  const createOrderMutation = useCreateOrder();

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

  const handlePay = async () => {
    const order = await createOrderMutation.mutateAsync({
      cabinet_id: cabinet.id,
      tariff_key: draft.tariff,
      duration_days: draft.durationDays,
      modules: draft.modules,
      sku_packs: draft.skuPacks,
      extra_users: draft.extraUsers,
      payment_method: 'card',
      ...(appliedPromo !== null ? { promo_code: appliedPromo.code } : {}),
    });

    if (!order.payment_url) return;

    const target =
      workspaceId !== undefined && workspaceId !== ''
        ? `${order.payment_url}?wid=${encodeURIComponent(workspaceId)}`
        : order.payment_url;

    window.location.href = target;
  };

  const handlePayClick = () => {
    void handlePay();
  };

  const button = (
    <Button
      fullWidth
      variant="primary"
      className="font-semibold"
      disabled={!eligible}
      loading={eligible && createOrderMutation.isPending}
      onClick={handlePayClick}
    >
      Оплатить картой
    </Button>
  );

  if (!eligible && blockReason) {
    return (
      <InfoTooltip text={CHECKOUT_BLOCKED_TOOLTIP[blockReason]} delay={400} position="top">
        <span className="block w-full">{button}</span>
      </InfoTooltip>
    );
  }

  return button;
};

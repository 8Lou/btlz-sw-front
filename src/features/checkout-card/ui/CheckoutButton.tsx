'use client';

import clsx from 'clsx';

import { useCreateOrder } from '@/entities/billing-order';
import type { BillingCabinet } from '@/entities/cabinet';
import type { PromoCode } from '@/entities/billing-promo';
import type { CabinetConfig } from '@/entities/tariff';
import { InvoiceCheckoutButton } from '@/features/checkout-invoice/ui/InvoiceCheckoutButton';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import {
  CHECKOUT_BLOCKED_TOOLTIP,
  type CheckoutBlockReason,
} from '@/widgets/tariff-page/ui/CheckoutGuard';

import type { CheckoutPaymentMethod } from './PaymentMethodPicker';

interface CheckoutButtonProps {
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
}: CheckoutButtonProps) => {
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

  const disabled = !eligible || createOrderMutation.isPending;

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

  const button = (
    // TODO: Использовать shared/Button
    <button
      type="button"
      disabled={disabled}
      onClick={() => void handlePay()}
      className={clsx(
        'w-full rounded-lg bg-primary-500 px-4 py-2.5 text-sm font-semibold text-white',
        { 'cursor-not-allowed opacity-60': disabled },
        { 'hover:bg-primary-600': !disabled },
      )}
    >
      {createOrderMutation.isPending ? 'Создаём заказ…' : 'Оплатить картой'}
    </button>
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

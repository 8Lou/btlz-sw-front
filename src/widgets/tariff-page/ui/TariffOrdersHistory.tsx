'use client';

import { useBillingOrders } from '@/entities/billing-order';
import type { BillingOrder } from '@/entities/billing-order';
import { formatCurrencyRub, formatDateRu } from '@/utils/format';

const ORDER_STATUS_LABEL: Record<BillingOrder['status'], string> = {
  pending: 'Ожидает оплаты',
  pending_invoice: 'Счёт выставлен',
  paid: 'Оплачен',
  failed: 'Отклонён',
  expired: 'Истёк',
};

const PAYMENT_METHOD_LABEL: Record<BillingOrder['payment_method'], string> = {
  card: 'Карта',
  invoice: 'Счёт',
};

export const TariffOrdersHistory = () => {
  const year = new Date().getFullYear();
  const { data, isPending, isError } = useBillingOrders({ year });

  if (isError) {
    return <p className="text-sm text-danger-700">Не удалось загрузить историю заказов.</p>;
  }

  if (isPending || data === undefined) {
    return <p className="text-sm text-gray-600">Загрузка…</p>;
  }

  if (data.length === 0) {
    return <p className="text-sm text-gray-600">Заказов за этот год пока нет.</p>;
  }

  return (
    <ul className="space-y-3">
      {data.map((row) => (
        <li
          key={row.id}
          className="rounded-lg border border-gray-200 bg-white p-4 text-sm text-gray-800 shadow-sm"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <span className="font-semibold text-gray-900">{formatDateRu(row.created_at)}</span>
            <span className="tabular-nums font-semibold">{formatCurrencyRub(row.amount_rub)}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-600">
            <span>{ORDER_STATUS_LABEL[row.status]}</span>
            <span>{PAYMENT_METHOD_LABEL[row.payment_method]}</span>
          </div>
        </li>
      ))}
    </ul>
  );
};

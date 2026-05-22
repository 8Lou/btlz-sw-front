'use client';

import type { ChangeEvent } from 'react';
import { useMemo, useState } from 'react';

import type { BillingOrderStatus, OrdersPeriodFilter } from '@/entities/billing-order';
import { useOrders } from '@/entities/billing-order';
import { useWorkspaceCabinets } from '@/entities/cabinet';
import { DownloadPdfButton } from '@/features/order-actions/ui/DownloadPdfButton';
import { formatCurrencyRub, formatDateRu } from '@/utils/format';
import { tariffTitle } from '@/widgets/tariff-page/lib/cabinetSubscriptionUi';

const PERIOD_ALL: OrdersPeriodFilter = 'all';

const PERIOD_OPTIONS: { value: OrdersPeriodFilter; label: string }[] = [
  { value: PERIOD_ALL, label: 'Все даты' },
  { value: '30', label: '30 дней' },
  { value: '90', label: '90 дней' },
];

const STATUS_ALL = 'all' as const;

const STATUS_OPTIONS: { value: typeof STATUS_ALL | BillingOrderStatus; label: string }[] = [
  { value: STATUS_ALL, label: 'Все статусы' },
  { value: 'pending', label: 'Ожидает оплаты' },
  { value: 'pending_invoice', label: 'Счёт выставлен' },
  { value: 'paid', label: 'Оплачен' },
  { value: 'failed', label: 'Отклонён' },
  { value: 'expired', label: 'Истёк' },
];

const STATUS_LABEL: Record<BillingOrderStatus, string> = {
  pending: 'Ожидает оплаты',
  pending_invoice: 'Счёт выставлен',
  paid: 'Оплачен',
  failed: 'Отклонён',
  expired: 'Истёк',
};

const PAYMENT_LABEL: Record<'card' | 'invoice', string> = {
  card: 'Карта',
  invoice: 'Счёт',
};

const formatDurationLabel = (days: number): string => `${days} дн.`;

export const TransactionHistoryWidget = () => {
  const [period, setPeriod] = useState<OrdersPeriodFilter>(PERIOD_ALL);
  const [status, setStatus] = useState<typeof STATUS_ALL | BillingOrderStatus>(STATUS_ALL);
  const filters = useMemo(
    () => ({
      period,
      status,
    }),
    [period, status],
  );

  const { data, isPending, isError } = useOrders(filters);
  const { data: cabinets } = useWorkspaceCabinets();

  const cabinetNameById = useMemo(() => {
    const m = new Map<string, string>();

    if (!cabinets) return m;

    for (const c of cabinets) {
      m.set(c.id, c.name);
    }

    return m;
  }, [cabinets]);

  const handlePeriodChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setPeriod(event.target.value as OrdersPeriodFilter);
  };

  const handleStatusChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setStatus(event.target.value as typeof STATUS_ALL | BillingOrderStatus);
  };

  if (isError) {
    return <p className="text-sm text-danger-700">Не удалось загрузить историю транзакций.</p>;
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="text-base font-semibold text-gray-900">История транзакций</h2>
      <div className="mt-4 flex flex-wrap gap-4">
        <label className="flex flex-col gap-1 text-sm text-gray-700">
          <span>Период</span>
          <select
            value={period}
            onChange={handlePeriodChange}
            className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm"
          >
            {PERIOD_OPTIONS.map((row) => (
              <option key={row.value} value={row.value}>
                {row.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm text-gray-700">
          <span>Статус</span>
          <select
            value={status}
            onChange={handleStatusChange}
            className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm"
          >
            {STATUS_OPTIONS.map((row) => (
              <option key={row.value} value={row.value}>
                {row.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-6 overflow-x-auto">
        {isPending || data === undefined ? (
          <p className="text-sm text-gray-600">Загрузка…</p>
        ) : data.length === 0 ? (
          <p className="text-sm text-gray-600">Заказов по выбранным фильтрам нет.</p>
        ) : (
          <table className="min-w-full divide-y divide-gray-200 text-left text-sm text-gray-800">
            <thead>
              <tr className="divide-x divide-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-600">
                <th className="whitespace-nowrap px-3 py-2">Дата</th>
                <th className="whitespace-nowrap px-3 py-2">Кабинет</th>
                <th className="whitespace-nowrap px-3 py-2">Тариф</th>
                <th className="whitespace-nowrap px-3 py-2">Длительность</th>
                <th className="whitespace-nowrap px-3 py-2">Сумма</th>
                <th className="whitespace-nowrap px-3 py-2">Статус</th>
                <th className="whitespace-nowrap px-3 py-2">Оплата</th>
                <th className="whitespace-nowrap px-3 py-2">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {data.map((row) => (
                <tr key={row.id} className="divide-x divide-gray-100">
                  <td className="whitespace-nowrap px-3 py-2">{formatDateRu(row.created_at)}</td>
                  <td className="px-3 py-2">
                    {cabinetNameById.get(row.cabinet_id) ?? row.cabinet_id}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2">{tariffTitle(row.tariff_key)}</td>
                  <td className="whitespace-nowrap px-3 py-2">
                    {formatDurationLabel(row.duration_days)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 tabular-nums">
                    {formatCurrencyRub(row.amount_rub)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2">{STATUS_LABEL[row.status]}</td>
                  <td className="whitespace-nowrap px-3 py-2">
                    {PAYMENT_LABEL[row.payment_method]}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2">
                    <DownloadPdfButton orderId={row.id} status={row.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

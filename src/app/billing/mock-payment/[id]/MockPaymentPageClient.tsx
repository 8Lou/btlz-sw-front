'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { confirmPaymentMock, getOrderStatus } from '@/entities/billing-order';
import { useWorkspaceCabinets } from '@/entities/cabinet';
import { routes } from '@/routes/routes';
import { formatCurrencyRub } from '@/utils/format';
import { tariffTitle } from '@/widgets/tariff-page/lib/cabinetSubscriptionUi';

interface MockPaymentPageClientProps {
  orderId: string;
}

export const MockPaymentPageClient = ({ orderId }: MockPaymentPageClientProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const wid = searchParams.get('wid') ?? undefined;
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  const { data: order, isPending } = useQuery({
    queryKey: ['billing', 'orders', orderId, 'detail'],
    queryFn: () => getOrderStatus(orderId),
    enabled: Boolean(orderId),
  });

  const { data: cabinets } = useWorkspaceCabinets();

  const cabinetName = useMemo(() => {
    if (!order || !cabinets) return null;

    return cabinets.find((c) => c.id === order.cabinet_id)?.name ?? null;
  }, [cabinets, order]);

  const pushOutcome = async (outcome: 'success' | 'fail') => {
    setError(null);

    try {
      await confirmPaymentMock(orderId, outcome);

      await queryClient.invalidateQueries({ queryKey: ['billing', 'cabinets'] });

      if (outcome === 'success') {
        router.push(routes.PROFILE_TARIFF_SUCCESS(orderId, wid));
      } else {
        router.push(routes.PROFILE_TARIFF_CANCEL(orderId, wid));
      }
    } catch {
      setError('Не удалось подтвердить оплату. Попробуйте ещё раз.');
    }
  };

  if (isPending || !order) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center text-sm text-gray-600">
        Загрузка заказа…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md space-y-6 px-4 py-12">
      <header className="space-y-1 text-center">
        <h1 className="text-lg font-semibold text-gray-900">Тестовая оплата</h1>
        <p className="text-sm text-gray-600">Заказ {order.id}</p>
      </header>

      <dl className="space-y-2 rounded-xl border border-gray-200 bg-white p-4 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-gray-500">Кабинет</dt>
          <dd className="text-right font-medium text-gray-900">
            {cabinetName ?? order.cabinet_id}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-gray-500">Тариф</dt>
          <dd className="text-right font-medium text-gray-900">{tariffTitle(order.tariff_key)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-gray-500">Сумма</dt>
          <dd className="text-right font-semibold tabular-nums text-gray-900">
            {formatCurrencyRub(order.amount_rub)}
          </dd>
        </div>
      </dl>

      {error ? <p className="text-center text-sm text-danger-600">{error}</p> : null}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => void pushOutcome('success')}
          className="flex-1 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Оплачено успешно
        </button>
        <button
          type="button"
          onClick={() => void pushOutcome('fail')}
          className="flex-1 rounded-lg bg-danger-600 px-4 py-3 text-sm font-semibold text-white hover:bg-danger-700"
        >
          Отказ
        </button>
      </div>
    </div>
  );
};

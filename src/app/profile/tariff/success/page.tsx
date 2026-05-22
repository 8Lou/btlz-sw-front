'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import { useOrderStatus } from '@/entities/billing-order';
import { TariffsFeatureGuard } from '@/features/feature-flags';
import { profileTariffReturnHref, routes } from '@/routes/routes';

const TariffPaymentSuccessContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const wid = searchParams.get('wid');
  const queryClient = useQueryClient();

  const { data: order, isPending, isError } = useOrderStatus(orderId ?? undefined);

  useEffect(() => {
    if (!order) return;

    if (order.status === 'failed' || order.status === 'expired') {
      router.replace(routes.PROFILE_TARIFF_CANCEL(orderId ?? undefined, wid ?? undefined));
    }
  }, [order, orderId, wid, router]);

  useEffect(() => {
    if (order?.status === 'paid') {
      void queryClient.invalidateQueries({ queryKey: ['billing', 'cabinets'] });
    }
  }, [order?.status, queryClient]);

  const tariffHref = profileTariffReturnHref(wid);

  if (!orderId || isError) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center text-sm text-danger-700">
        Некорректная ссылка.
      </div>
    );
  }

  if (isPending || !order) {
    return (
      <div className="mx-auto max-w-md space-y-4 px-4 py-16 text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
        <p className="text-sm text-gray-700">Подтверждаем оплату…</p>
      </div>
    );
  }

  if (order.status === 'pending_invoice') {
    return (
      <div className="mx-auto max-w-md space-y-6 px-4 py-16 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-100 text-2xl text-primary-700">
          ✓
        </div>
        <p className="text-base text-gray-800">
          Счёт сформирован. Документы будут отправлены на email.
        </p>
        <Link
          href={tariffHref}
          className="inline-flex rounded-lg bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-600"
        >
          К тарифу
        </Link>
      </div>
    );
  }

  if (order.status === 'pending') {
    return (
      <div className="mx-auto max-w-md space-y-4 px-4 py-16 text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
        <p className="text-sm text-gray-700">Подтверждаем оплату…</p>
      </div>
    );
  }

  if (order.status === 'paid') {
    return (
      <div className="mx-auto max-w-md space-y-6 px-4 py-16 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-700">
          ✓
        </div>
        <p className="text-base font-semibold text-gray-900">Оплата прошла успешно</p>
        <Link
          href={tariffHref}
          className="inline-flex rounded-lg bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-600"
        >
          К тарифу
        </Link>
      </div>
    );
  }

  return null;
};

const TariffPaymentSuccessPageInner = () => {
  const searchParams = useSearchParams();
  const wid = searchParams.get('wid') ?? undefined;

  return (
    <TariffsFeatureGuard workspaceId={wid}>
      <TariffPaymentSuccessContent />
    </TariffsFeatureGuard>
  );
};

export default function TariffPaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md space-y-4 px-4 py-16 text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
          <p className="text-sm text-gray-700">Подтверждаем оплату…</p>
        </div>
      }
    >
      <TariffPaymentSuccessPageInner />
    </Suspense>
  );
}

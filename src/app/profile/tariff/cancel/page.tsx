'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

import { TariffsFeatureGuard } from '@/features/feature-flags';
import { profileTariffReturnHref } from '@/routes/routes';

const TariffPaymentCancelContent = () => {
  const searchParams = useSearchParams();
  const wid = searchParams.get('wid');

  const tariffHref = profileTariffReturnHref(wid);

  return (
    <div className="mx-auto max-w-md space-y-6 px-4 py-16 text-center">
      <p className="text-sm text-gray-800">
        Оплата не прошла. Попробуйте ещё раз или свяжитесь с менеджером.
      </p>
      <Link
        href={tariffHref}
        className="inline-flex rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-900 hover:bg-gray-50"
      >
        Назад к тарифу
      </Link>
    </div>
  );
};

const TariffPaymentCancelPageInner = () => {
  const searchParams = useSearchParams();
  const wid = searchParams.get('wid') ?? undefined;

  return (
    <TariffsFeatureGuard workspaceId={wid}>
      <TariffPaymentCancelContent />
    </TariffsFeatureGuard>
  );
};

export default function TariffPaymentCancelPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
        </div>
      }
    >
      <TariffPaymentCancelPageInner />
    </Suspense>
  );
}

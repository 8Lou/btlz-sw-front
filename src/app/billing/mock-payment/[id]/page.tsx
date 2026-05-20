import { notFound } from 'next/navigation';

import { MockPaymentPageClient } from './MockPaymentPageClient';
import { TariffsFeatureGuard } from '@/features/feature-flags';
import { USE_BILLING_API_MOCK } from '@/shared/config/billing';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function MockPaymentPage(props: PageProps) {
  if (!USE_BILLING_API_MOCK) notFound();

  const { id } = await props.params;

  return (
    <TariffsFeatureGuard>
      <MockPaymentPageClient orderId={id} />
    </TariffsFeatureGuard>
  );
}

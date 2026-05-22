import { notFound } from 'next/navigation';

import { MockPaymentPageClient } from './MockPaymentPageClient';
import { TariffsFeatureGuard } from '@/features/feature-flags';
import { resolveBillingApiMockEnabled } from '@/features/feature-flags/lib/resolveBillingApiMockEnabled';
import { readFeatureFlags } from '@/features/feature-flags/lib/storage.server';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function MockPaymentPage(props: PageProps) {
  if (!resolveBillingApiMockEnabled(readFeatureFlags())) notFound();

  const { id } = await props.params;

  return (
    <TariffsFeatureGuard>
      <MockPaymentPageClient orderId={id} />
    </TariffsFeatureGuard>
  );
}

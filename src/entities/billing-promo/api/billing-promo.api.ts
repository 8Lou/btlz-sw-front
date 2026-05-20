import { billingFetch } from '@/shared/api/billing';

import type { PromoValidationResult } from '../model/types';

export async function validatePromo(
  code: string,
  cabinetId: string,
): Promise<PromoValidationResult> {
  return billingFetch<PromoValidationResult>('/promos/validate', {
    method: 'POST',
    body: JSON.stringify({ code, cabinet_id: cabinetId }),
  });
}

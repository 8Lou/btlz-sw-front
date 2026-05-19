import { billingFetch } from '@/shared/api/billing';

import type { CreateLegalEntityPayload, LegalEntity } from '../model/types';

export async function listLegalEntities(): Promise<LegalEntity[]> {
  return billingFetch<LegalEntity[]>('/legal-entities');
}

export async function createLegalEntity(payload: CreateLegalEntityPayload): Promise<LegalEntity> {
  return billingFetch<LegalEntity>('/legal-entities', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function searchByInn(inn: string): Promise<LegalEntity[]> {
  const qs = new URLSearchParams({ inn });

  return billingFetch<LegalEntity[]>(`/legal-entities/search?${qs.toString()}`, {
    method: 'POST',
  });
}

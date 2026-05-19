import { billingFetch } from '@/shared/api/billing';
import { BILLING_API_BASE } from '@/shared/config/billing';

import type { BillingDocument, DocumentsListFilters } from '../model/types';

export async function listDocuments(filters: DocumentsListFilters): Promise<BillingDocument[]> {
  const qs = new URLSearchParams();

  if (filters.period !== 'all') {
    qs.set('period', filters.period);
  }

  if (filters.legal_entity_id !== 'all') {
    qs.set('legal_entity_id', filters.legal_entity_id);
  }

  const suffix = qs.toString() !== '' ? `?${qs.toString()}` : '';

  return billingFetch<BillingDocument[]>(`/documents${suffix}`);
}

export function getDocumentPdfUrl(documentId: string): string {
  return `${BILLING_API_BASE}/documents/${encodeURIComponent(documentId)}/pdf`;
}

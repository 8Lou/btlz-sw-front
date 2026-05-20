import { billingFetch } from '@/shared/api/billing';
import { BILLING_API_BASE } from '@/shared/config/billing';

import type { BillingDocument, DocumentsListFilters } from '../model/types';

export async function listDocuments(filters: DocumentsListFilters): Promise<BillingDocument[]> {
  const qs = new URLSearchParams();

  qs.set('period', filters.period);
  qs.set('legal_entity_id', filters.legal_entity_id);

  if (filters.limit !== undefined) {
    qs.set('limit', String(filters.limit));
  }

  return billingFetch<BillingDocument[]>(`/documents?${qs.toString()}`);
}

export function getDocumentPdfUrl(documentId: string): string {
  return `${BILLING_API_BASE}/documents/${encodeURIComponent(documentId)}/pdf`;
}

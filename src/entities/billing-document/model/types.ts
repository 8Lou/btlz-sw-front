export type BillingDocumentType = 'upd';

export interface BillingDocument {
  id: string;
  type: BillingDocumentType;
  number: string;
  period_from: string;
  period_to: string;
  amount_rub: number;
  vat_rub: number;
  legal_entity_id: string;
  created_at: string;
}

export type DocumentsPeriodFilter = '30' | '90' | 'all';

export interface DocumentsListFilters {
  period: DocumentsPeriodFilter;
  legal_entity_id: string | 'all';
  limit?: number;
}

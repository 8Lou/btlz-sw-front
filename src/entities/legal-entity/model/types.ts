export interface LegalEntity {
  id: string;
  company_name: string;
  inn: string;
  kpp?: string;
  postal_address: string;
  legal_address: string;
  created_at: string;
}

export interface CreateLegalEntityPayload {
  company_name: string;
  inn: string;
  kpp?: string;
  postal_address: string;
  legal_address: string;
}

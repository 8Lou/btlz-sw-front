import type { BillingDocument } from '@/entities/billing-document';
import type { LegalEntity } from '@/entities/legal-entity';

export const SEED_LEGAL_ENTITY_ID = 'le-seed-64400948';
export const LEGAL_ENTITIES_INITIAL: LegalEntity[] = [
  {
    id: SEED_LEGAL_ENTITY_ID,
    company_name: 'ООО «Мок Юрлицо»',
    inn: '7736050003',
    postal_address: '125167, г. Москва',
    legal_address: 'г. Москва, вн. тер. г. муниципальный округ Хорошёвский',
    created_at: '2025-01-02T09:00:00.000Z',
  },
];

export const DOCUMENTS_INITIAL: BillingDocument[] = [
  {
    id: 'doc-seed-upd-1',
    type: 'upd',
    number: 'УПД-SEED-001',
    period_from: '2025-01-01',
    period_to: '2025-01-31',
    amount_rub: 49_900,
    vat_rub: 8317,
    legal_entity_id: SEED_LEGAL_ENTITY_ID,
    created_at: '2025-01-10T12:00:00.000Z',
  },
];

import type { BillingOrder } from '@/entities/billing-order';

import { SEED_LEGAL_ENTITY_ID } from './billingDocumentsSeed';
import { BILLING_CABINET_IDS } from './cabinets';
import { MOCK_WORKSPACE } from './workspace';

const ORDER_SEED_PAID_INVOICE_ID = 'ord-seed-paid-inv-1';

const SKU_ZERO = { 10: 0, 50: 0, 100: 0, 500: 0 } as const;

const SEED_PAID_INVOICE_ORDER: BillingOrder = {
  id: ORDER_SEED_PAID_INVOICE_ID,
  workspace_id: MOCK_WORKSPACE.id,
  cabinet_id: BILLING_CABINET_IDS.proActive,
  tariff_key: 'pro',
  duration_days: 30,
  modules: { gem: true, fin: false },
  sku_packs: { ...SKU_ZERO },
  extra_users: 0,
  payment_method: 'invoice',
  status: 'paid',
  amount_rub: 49_900,
  created_at: '2025-01-10T12:00:00.000Z',
  expires_at: '2025-02-10T12:00:00.000Z',
  legal_entity_id: SEED_LEGAL_ENTITY_ID,
};

export const ORDERS_INITIAL: BillingOrder[] = [SEED_PAID_INVOICE_ORDER];

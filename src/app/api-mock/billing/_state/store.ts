import type { StoredBillingCabinetRow } from '@/app/api-mock/billing/_fixtures/cabinets';
import { MOCK_CABINETS } from '@/app/api-mock/billing/_fixtures/cabinets';
import {
  DOCUMENTS_INITIAL,
  LEGAL_ENTITIES_INITIAL,
} from '@/app/api-mock/billing/_fixtures/billingDocumentsSeed';
import { ORDERS_INITIAL } from '@/app/api-mock/billing/_fixtures/orders';
import { MOCK_SUBSCRIPTIONS } from '@/app/api-mock/billing/_fixtures/subscriptions';
import { MOCK_WORKSPACE } from '@/app/api-mock/billing/_fixtures/workspace';
import type { BillingDocument } from '@/entities/billing-document';
import type { BillingOrder } from '@/entities/billing-order';
import type { LegalEntity } from '@/entities/legal-entity';
import type { Subscription } from '@/entities/subscription';

const GLOBAL_KEY = '__10X_BILLING_MOCK_STATE__' as const;

type GlobalWithBilling = typeof globalThis & {
  [GLOBAL_KEY]?: BillingMockState;
};

export interface EntityGeneral<T = string> {
  id: T;
}

export interface MockWorkspace extends EntityGeneral {
  user_email: string;
  trial_used_at: string | null;
  saved_card: { mask: string };
}

/* eslint-disable @typescript-eslint/no-empty-object-type -- отдельные имена сущностей мок-сторa при общем id */
export interface BillingCabinet extends EntityGeneral {}
/* eslint-enable @typescript-eslint/no-empty-object-type */

export interface BillingMockState {
  workspace: MockWorkspace;
  cabinets: StoredBillingCabinetRow[];
  subscriptions: Subscription[];
  orders: BillingOrder[];
  legalEntities: LegalEntity[];
  documents: BillingDocument[];
}

function cloneCabinets(): StoredBillingCabinetRow[] {
  return structuredClone(MOCK_CABINETS);
}

function cloneSubscriptions(): Subscription[] {
  return structuredClone(MOCK_SUBSCRIPTIONS);
}

function createInitialState(): BillingMockState {
  return {
    workspace: { ...MOCK_WORKSPACE },
    cabinets: cloneCabinets(),
    subscriptions: cloneSubscriptions(),
    orders: structuredClone(ORDERS_INITIAL),
    legalEntities: structuredClone(LEGAL_ENTITIES_INITIAL),
    documents: structuredClone(DOCUMENTS_INITIAL),
  };
}

function getGlobal(): GlobalWithBilling {
  return globalThis as GlobalWithBilling;
}

export function getBillingState(): BillingMockState {
  const g = getGlobal();

  if (!g[GLOBAL_KEY]) {
    g[GLOBAL_KEY] = createInitialState();
  }

  return g[GLOBAL_KEY];
}

export function setBillingState(patch: Partial<BillingMockState>): void {
  const g = getGlobal();
  const current = getBillingState();

  g[GLOBAL_KEY] = {
    workspace: patch.workspace ?? current.workspace,
    cabinets: patch.cabinets ?? current.cabinets,
    subscriptions: patch.subscriptions ?? current.subscriptions,
    orders: patch.orders ?? current.orders,
    legalEntities: patch.legalEntities ?? current.legalEntities,
    documents: patch.documents ?? current.documents,
  };
}

export function resetBillingState(): void {
  const g = getGlobal();

  g[GLOBAL_KEY] = createInitialState();
}

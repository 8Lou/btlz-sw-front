export const BILLING_CABINET_IDS = {
  proActive: '64400948-cab-pro-active',
  microActive: '64400948-cab-micro-active',
  noSub: '64400948-cab-no-sub',
} as const;

export interface StoredBillingCabinetRow {
  id: string;
  sid: string;
  name: string;
  revenue90d: number;
}

export const MOCK_CABINETS: StoredBillingCabinetRow[] = [
  {
    id: BILLING_CABINET_IDS.proActive,
    sid: 'billing-sid-pro-active',
    name: 'Pro Active',
    revenue90d: 15_000_000,
  },
  {
    id: BILLING_CABINET_IDS.microActive,
    sid: 'billing-sid-micro-active',
    name: 'Micro Active',
    revenue90d: 3_000_000,
  },
  {
    id: BILLING_CABINET_IDS.noSub,
    sid: 'billing-sid-no-sub',
    name: 'No Sub',
    revenue90d: 1_000_000,
  },
];

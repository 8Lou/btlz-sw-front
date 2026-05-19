import type { SkuPackSize } from '@/entities/tariff';
import type { Subscription } from '@/entities/subscription';
import { MOCK_WORKSPACE } from './workspace';
import { BILLING_CABINET_IDS } from './cabinets';

const skuZeros = (): Record<SkuPackSize, number> => ({
  10: 0,
  50: 0,
  100: 0,
  500: 0,
});

const workspaceId = MOCK_WORKSPACE.id;
const DAY_MS = 24 * 60 * 60 * 1000;

const proStarts = '2026-05-01T00:00:00.000Z';
const microStarts = '2026-05-02T12:00:00.000Z';

const proExpires = new Date(new Date(proStarts).getTime() + 360 * DAY_MS).toISOString();
const microExpires = new Date(new Date(microStarts).getTime() + 30 * DAY_MS).toISOString();

const proSku: Record<SkuPackSize, number> = {
  ...skuZeros(),
  50: 1,
};

export const MOCK_SUBSCRIPTIONS: Subscription[] = [
  {
    id: '64400948-sub-pro-360',
    cabinet_id: BILLING_CABINET_IDS.proActive,
    workspace_id: workspaceId,
    tariff_key: 'pro',
    status: 'active',
    starts_at: proStarts,
    expires_at: proExpires,
    duration_days: 360,
    modules: { gem: true, fin: true },
    sku_packs: proSku,
    extra_users: 0,
    recurrent_enabled: true,
    recurrent_card_id: null,
    cancelled_at: null,
    cancellation_reason: null,
    created_at: '2026-04-01T08:00:00.000Z',
  },
  {
    id: '64400948-sub-micro-30',
    cabinet_id: BILLING_CABINET_IDS.microActive,
    workspace_id: workspaceId,
    tariff_key: 'micro',
    status: 'active',
    starts_at: microStarts,
    expires_at: microExpires,
    duration_days: 30,
    modules: { gem: false, fin: false },
    sku_packs: skuZeros(),
    extra_users: 0,
    recurrent_enabled: false,
    recurrent_card_id: null,
    cancelled_at: null,
    cancellation_reason: null,
    created_at: '2026-04-28T09:30:00.000Z',
  },
];

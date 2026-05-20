import { buildPricingConfig } from '@/app/api-mock/billing/_config/pricingConfig';
import { assertMockEnabled, jsonError, jsonOk } from '@/app/api-mock/billing/_lib/guard';
import { mockPromoForOrderCode } from '@/app/api-mock/billing/_lib/mockPromoResolve';
import { workspaceBillingCabinets } from '@/app/api-mock/billing/_lib/workspaceBillingCabinets';
import { getBillingState, setBillingState } from '@/app/api-mock/billing/_state/store';
import type {
  BillingOrder,
  BillingOrderStatus,
  CreateOrderPayload,
} from '@/entities/billing-order';
import type {
  CabinetConfig,
  DurationDays,
  ModuleKey,
  SkuPackSize,
  TariffKey,
} from '@/entities/tariff';
import {
  calcCabinet,
  mapCabinetsForPricing,
  totalActiveProCabinets,
  withDefaultActivateFlags,
} from '@/entities/tariff';
import { MS_PER_DAY, MS_PER_HOUR } from '@/shared/consts/timeConstants';
import { draftFromCabinet } from '@/widgets/tariff-page/lib/draftFromCabinet';

const ORDER_PENDING_HOURS = 24;

const STATUSES: BillingOrderStatus[] = ['pending', 'pending_invoice', 'paid', 'failed', 'expired'];

const TARIFF_KEYS: TariffKey[] = ['trial', 'micro', 'pro'];
const MODULE_KEYS: ModuleKey[] = ['gem', 'fin'];
const SKU_KEYS: SkuPackSize[] = [10, 50, 100, 500];

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function parseSkuPacks(raw: unknown): Record<SkuPackSize, number> | null {
  if (!isRecord(raw)) return null;

  const out: Record<SkuPackSize, number> = {
    10: 0,
    50: 0,
    100: 0,
    500: 0,
  };

  for (const k of SKU_KEYS) {
    const n = raw[String(k)];

    if (typeof n !== 'number' || !Number.isFinite(n) || n < 0 || !Number.isInteger(n)) return null;

    out[k] = n;
  }

  return out;
}

function parseModules(raw: unknown): Record<ModuleKey, boolean> | null {
  if (!isRecord(raw)) return null;

  const out: Record<ModuleKey, boolean> = {
    gem: false,
    fin: false,
  };

  for (const k of MODULE_KEYS) {
    const v = raw[k];

    if (typeof v !== 'boolean') return null;

    out[k] = v;
  }

  return out;
}

function parseCreatePayload(body: unknown): CreateOrderPayload | null {
  if (!isRecord(body)) return null;

  const cabinet_id = body.cabinet_id;
  const tariff_key = body.tariff_key;
  const duration_days = body.duration_days;
  const modules = parseModules(body.modules);
  const sku_packs = parseSkuPacks(body.sku_packs);
  const extra_users = body.extra_users;
  const payment_method = body.payment_method;
  const legal_entity_id_raw = body.legal_entity_id;

  if (typeof cabinet_id !== 'string' || cabinet_id === '') return null;

  if (typeof tariff_key !== 'string' || !TARIFF_KEYS.includes(tariff_key as TariffKey)) return null;

  if (typeof duration_days !== 'number' || !Number.isInteger(duration_days)) return null;

  if (!modules || !sku_packs) return null;

  if (typeof extra_users !== 'number' || !Number.isInteger(extra_users) || extra_users < 0)
    return null;

  if (payment_method !== 'card' && payment_method !== 'invoice') return null;

  if (payment_method === 'invoice') {
    if (typeof legal_entity_id_raw !== 'string' || legal_entity_id_raw === '') return null;
  } else if (legal_entity_id_raw !== undefined) {
    return null;
  }

  const promo_code = typeof body.promo_code === 'string' ? body.promo_code : undefined;

  return {
    cabinet_id,
    tariff_key: tariff_key as TariffKey,
    duration_days: duration_days as DurationDays,
    modules,
    sku_packs,
    extra_users,
    payment_method,
    promo_code,
    ...(payment_method === 'invoice' ? { legal_entity_id: legal_entity_id_raw as string } : {}),
  };
}

function cabinetConfigFromPayload(payload: CreateOrderPayload, sid: string): CabinetConfig {
  return withDefaultActivateFlags({
    cabinetId: sid,
    tariff: payload.tariff_key,
    durationDays: payload.duration_days,
    modules: payload.modules,
    skuPacks: payload.sku_packs,
    extraUsers: payload.extra_users,
  });
}

export async function GET(req: Request): Promise<Response> {
  assertMockEnabled();
  const url = new URL(req.url);
  const yearRaw = url.searchParams.get('year');
  const yearParsed = yearRaw !== null && yearRaw !== '' ? Number(yearRaw) : undefined;
  const year = yearParsed !== undefined && !Number.isNaN(yearParsed) ? yearParsed : undefined;
  const periodRaw = url.searchParams.get('period');
  const statusRaw = url.searchParams.get('status');

  const state = getBillingState();
  let rows: BillingOrder[] = state.orders.filter((o) => o.workspace_id === state.workspace.id);

  if (year !== undefined) {
    rows = rows.filter((o) => new Date(o.created_at).getFullYear() === year);
  }

  if (periodRaw === '30' || periodRaw === '90') {
    const days = periodRaw === '30' ? 30 : 90;
    const cutoff = Date.now() - days * MS_PER_DAY;

    rows = rows.filter((o) => new Date(o.created_at).getTime() >= cutoff);
  }

  if (statusRaw !== null && statusRaw !== '' && statusRaw !== 'all') {
    if (STATUSES.includes(statusRaw as BillingOrderStatus)) {
      rows = rows.filter((o) => o.status === statusRaw);
    }
  }

  rows.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  return jsonOk(rows);
}

export async function POST(req: Request): Promise<Response> {
  assertMockEnabled();

  let body: unknown;

  try {
    body = await req.json();
  } catch {
    return jsonError(400, 'Некорректное тело запроса');
  }

  const parsed = parseCreatePayload(body);

  if (!parsed) {
    return jsonError(400, 'Некорректные данные заказа');
  }

  const state = getBillingState();
  const row = state.cabinets.find((c) => c.id === parsed.cabinet_id);

  if (!row) {
    return jsonError(404, 'Кабинет не найден');
  }

  if (parsed.payment_method === 'invoice') {
    const legalEntity = state.legalEntities.find((e) => e.id === parsed.legal_entity_id);

    if (!legalEntity) {
      return jsonError(404, 'Юрлицо не найдено');
    }
  }

  const pricing = buildPricingConfig();
  const allowedDays = pricing.allowedDurations[parsed.tariff_key];

  if (!allowedDays.includes(parsed.duration_days)) {
    return jsonError(400, 'Недопустимая длительность для тарифа');
  }

  const billingCabinets = workspaceBillingCabinets(state);
  const pricingCabinets = mapCabinetsForPricing(billingCabinets);

  const configs = billingCabinets.map((bc) =>
    bc.sid === row.sid ? cabinetConfigFromPayload(parsed, row.sid) : draftFromCabinet(bc),
  );

  const cabinetEntity = billingCabinets.find((c) => c.id === parsed.cabinet_id);
  const pricingCabinetForTarget = pricingCabinets.find((c) => c.sid === row.sid);
  const orderPromo =
    cabinetEntity !== undefined ? mockPromoForOrderCode(parsed.promo_code, cabinetEntity) : null;

  const totalPro = totalActiveProCabinets(configs, pricingCabinets);
  const targetCfg = cabinetConfigFromPayload(parsed, row.sid);
  const breakdown = calcCabinet(
    targetCfg,
    {
      pricing,
      activeSubscription: pricingCabinetForTarget?.activeSubscription ?? null,
      totalActiveProCabinets: totalPro,
    },
    orderPromo,
  );

  const id = crypto.randomUUID();
  const created_at = new Date().toISOString();
  const expires_at = new Date(Date.now() + ORDER_PENDING_HOURS * MS_PER_HOUR).toISOString();

  const isInvoice = parsed.payment_method === 'invoice';

  const order: BillingOrder = {
    id,
    workspace_id: state.workspace.id,
    cabinet_id: parsed.cabinet_id,
    tariff_key: parsed.tariff_key,
    duration_days: parsed.duration_days,
    modules: parsed.modules,
    sku_packs: parsed.sku_packs,
    extra_users: parsed.extra_users,
    payment_method: parsed.payment_method,
    status: isInvoice ? 'pending_invoice' : 'pending',
    amount_rub: breakdown.subtotal,
    created_at,
    expires_at,
    ...(isInvoice
      ? { legal_entity_id: parsed.legal_entity_id }
      : { payment_url: `/billing/mock-payment/${id}` }),
  };

  setBillingState({ orders: [...state.orders, order] });

  return jsonOk(order);
}

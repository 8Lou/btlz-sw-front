import { assertMockEnabled, jsonError, jsonOk } from '@/app/api-mock/billing/_lib/guard';
import { getBillingState, setBillingState } from '@/app/api-mock/billing/_state/store';
import type { CreateLegalEntityPayload, LegalEntity } from '@/entities/legal-entity';

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function parseCreatePayload(body: unknown): CreateLegalEntityPayload | null {
  if (!isRecord(body)) return null;

  const company_name = body.company_name;
  const inn = body.inn;
  const kpp = body.kpp;
  const postal_address = body.postal_address;
  const legal_address = body.legal_address;

  if (typeof company_name !== 'string' || company_name.trim() === '') return null;

  if (typeof inn !== 'string' || inn.trim() === '') return null;

  if (typeof postal_address !== 'string' || postal_address.trim() === '') return null;

  if (typeof legal_address !== 'string' || legal_address.trim() === '') return null;

  if (kpp !== undefined && typeof kpp !== 'string') return null;

  return {
    company_name: company_name.trim(),
    inn: inn.trim(),
    ...(typeof kpp === 'string' && kpp.trim() !== '' ? { kpp: kpp.trim() } : {}),
    postal_address: postal_address.trim(),
    legal_address: legal_address.trim(),
  };
}

export async function GET(): Promise<Response> {
  assertMockEnabled();

  const state = getBillingState();

  return jsonOk(state.legalEntities);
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
    return jsonError(400, 'Некорректные данные юрлица');
  }

  const state = getBillingState();
  const id = crypto.randomUUID();
  const created_at = new Date().toISOString();

  const row: LegalEntity = {
    id,
    company_name: parsed.company_name,
    inn: parsed.inn,
    ...(parsed.kpp !== undefined ? { kpp: parsed.kpp } : {}),
    postal_address: parsed.postal_address,
    legal_address: parsed.legal_address,
    created_at,
  };

  setBillingState({ legalEntities: [...state.legalEntities, row] });

  return jsonOk(row);
}

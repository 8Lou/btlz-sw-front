import { assertMockEnabled, jsonOk } from '@/app/api-mock/billing/_lib/guard';
import type { LegalEntity } from '@/entities/legal-entity';

const MOCK_INN_OOO = '7707083893';
const MOCK_INN_IP = '504705392076';

function suggestionRows(inn: string, created_at: string): LegalEntity[] {
  if (inn === MOCK_INN_OOO) {
    return [
      {
        id: `suggest-ooo-${inn}`,
        company_name: 'ООО Тест',
        inn: MOCK_INN_OOO,
        kpp: '770701001',
        postal_address: '123242, г. Москва, ул. Баррикадная, д. 19 стр. 1',
        legal_address: '123242, г. Москва, ул. Баррикадная, д. 19 стр. 1',
        created_at,
      },
    ];
  }

  if (inn === MOCK_INN_IP) {
    return [
      {
        id: `suggest-ip-${inn}`,
        company_name: 'ИП Иванов И.И.',
        inn: MOCK_INN_IP,
        postal_address: '350087, Краснодарский край, г. Краснодар, ул. Примерная, д. 1',
        legal_address: '350087, Краснодарский край, г. Краснодар, ул. Примерная, д. 1',
        created_at,
      },
    ];
  }

  return [];
}

export async function POST(req: Request): Promise<Response> {
  assertMockEnabled();

  const url = new URL(req.url);
  const innRaw = url.searchParams.get('inn') ?? '';
  const digits = innRaw.replace(/\D/g, '');
  const created_at = new Date().toISOString();

  return jsonOk(suggestionRows(digits, created_at));
}

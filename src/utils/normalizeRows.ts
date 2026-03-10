import { Row } from '@/components/baseTable/types';

const NUMERIC_FIELDS = [
  'sebes_rub',
  'markirovka_rub',
  'tax',
  'vat_perc',
  'additional_costs',
  'priemka_base_l',
  'drr',
  'discounted_price',
  'volume',
  'spp',
  'perc_mp',
  'turnover',
  'delivery_mp_with_buyout_rub',
  'hranenie_rub',
  'buyout_percent',
];

type NumericField = (typeof NUMERIC_FIELDS)[number];

export function normalizeRows<TRow extends Row>(rows: TRow[]): TRow[] {
  return rows.map((row) => {
    const newRow = { ...row } as Record<NumericField, unknown>;
    NUMERIC_FIELDS.forEach((field) => {
      if (newRow[field] !== undefined && newRow[field] !== null && newRow[field] !== '') {
        const value = String(newRow[field])
          .replace(/[^0-9,.-]/g, '')
          .replace(',', '.');
        if (value === '' || value === '-' || value === '.' || value === ',') {
          newRow[field] = null;
        } else {
          const num = Number(value);
          newRow[field] = isNaN(num) ? null : num;
        }
      }
    });
    return newRow as TRow;
  });
}

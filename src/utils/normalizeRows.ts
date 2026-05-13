import { Row } from '@/components/baseTable/types';
import { dateLittleEndianFormat } from '@/components/table/shared/configs/dateLittleEndianFormat';
import { normalizeDateString } from '@/shared/utils/dateUtils';

const DATE_FIELDS = dateLittleEndianFormat;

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
        const num = Number(String(newRow[field]).replace(',', '.'));

        if (!isNaN(num)) {
          newRow[field] = num;
        }
      }
    });
    DATE_FIELDS.forEach((field) => {
      if (typeof newRow[field] === 'string') {
        newRow[field] = normalizeDateString(newRow[field] as string);
      }
    });

    return newRow as TRow;
  });
}

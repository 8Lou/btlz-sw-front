import { formatCurrencyRub, formatDateToDDMMYYYY, formatPercent } from '@/utils/format';
import type { ExportColumnConfig } from '@/shared/lib/file-export/exportToExcel';
import type { UnitRow } from '../[id]/model';

export const unitExportColumns: ExportColumnConfig<UnitRow>[] = [
  {
    key: 'date',
    techKey: 'date',
    header: 'Дата',
    getValue: (row) => formatDateToDDMMYYYY(row.date),
  },
  {
    key: 'nmId',
    techKey: 'nm_id',
    header: 'SKU',
  },
  {
    key: 'barcode',
    techKey: 'barcode',
    header: 'Штрихкод',
    getValue: (row) => row.barcodes?.[0]?.barcode ?? '',
  },
  {
    key: 'vendorCode',
    techKey: 'vendor_code',
    header: 'Артикул продавца',
  },
  {
    key: 'subjectName',
    techKey: 'subject_name',
    header: 'Категория',
  },
  {
    key: 'sebesRub',
    techKey: 'sebes_rub',
    header: 'Закупка',
    getValue: (row) => formatCurrencyRub(row.sebesRub),
  },
  {
    key: 'markirovkaRub',
    techKey: 'markirovka_rub',
    header: 'Маркировка',
    getValue: (row) => formatCurrencyRub(row.markirovkaRub),
  },
  {
    key: 'additionalCosts',
    techKey: 'additional_costs',
    header: 'Доп. расходы',
    getValue: (row) => formatCurrencyRub(row.additionalCosts),
  },
  {
    key: 'taxType',
    techKey: 'tax_type',
    header: 'Тип налога',
  },
  {
    key: 'tax',
    techKey: 'tax',
    header: 'Налог, %',
    getValue: (row) => formatPercent(row.tax),
  },
  {
    key: 'vatPerc',
    techKey: 'vat_perc',
    header: 'НДС, %',
    getValue: (row) => formatPercent(row.vatPerc),
  },
  {
    key: 'percMp',
    techKey: 'perc_mp',
    header: 'Итоговый % МП',
    getValue: (row) => formatPercent(row.percMp),
  },
  {
    key: 'deliveryMpWithBuyoutRub',
    techKey: 'delivery_mp_with_buyout_rub',
    header: 'Логистика МП с % выкупа (финотчет)',
    getValue: (row) => formatCurrencyRub(row.deliveryMpWithBuyoutRub),
  },
  {
    key: 'hranenieRub',
    techKey: 'hranenie_rub',
    header: 'Хранение, итог',
    getValue: (row) => formatCurrencyRub(row.hranenieRub),
  },
  {
    key: 'priemkaRub',
    techKey: 'priemka_rub',
    header: 'Приёмка 1 шт, средний 90Д',
    getValue: (row) => formatCurrencyRub(row.priemkaRub),
  },
  {
    key: 'acquiringRub',
    techKey: 'acquiring_rub',
    header: 'Эквайринг',
    getValue: (row) => formatCurrencyRub(row.acquiringRub),
  },
];

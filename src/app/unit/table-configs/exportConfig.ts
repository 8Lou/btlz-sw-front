import { WbBarcodesHistory } from '@/features/unit/expense-accounting-export';
import type { ExportColumnConfig } from '@/shared/lib/file-export/exportToExcel';

export const unitExportColumns: ExportColumnConfig<WbBarcodesHistory>[] = [
  {
    key: 'date',
    techKey: 'date',
    header: 'Дата',
    format: 'dd.mm.yyyy',
    getValue: (row) => (row.date ? new Date(row.date) : ''),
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
    format: '#,##0" ₽"',
  },
  {
    key: 'markirovkaRub',
    techKey: 'markirovka_rub',
    header: 'Маркировка',
    format: '#,##0" ₽"',
  },
  {
    key: 'additionalCosts',
    techKey: 'additional_costs',
    header: 'Доп. расходы',
    format: '#,##0" ₽"',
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
    format: '0.00%',
  },
  {
    key: 'vatPerc',
    techKey: 'vat_perc',
    header: 'НДС, %',
    format: '0.00%',
  },
  {
    key: 'percMp',
    techKey: 'perc_mp',
    header: 'Итоговый % МП',
    format: '0.00%',
  },
  {
    key: 'deliveryMpWithBuyoutRub',
    techKey: 'delivery_mp_with_buyout_rub',
    header: 'Логистика МП с % выкупа (финотчет)',
    format: '#,##0" ₽"',
  },
  {
    key: 'hranenieRub',
    techKey: 'hranenie_rub',
    header: 'Хранение, итог',
    format: '#,##0" ₽"',
  },
  {
    key: 'priemkaRub',
    techKey: 'priemka_rub',
    header: 'Приёмка 1 шт, средний 90Д',
    format: '#,##0" ₽"',
  },
  {
    key: 'acquiringRub',
    techKey: 'acquiring_rub',
    header: 'Эквайринг',
    format: '#,##0" ₽"',
  },
];

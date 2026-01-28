import { formatCurrencyRub, formatDateToDDMMYYYY, formatPercent } from '@/utils/format';
import type { ExportColumnConfig } from '@/shared/lib/file-export/exportToExcel';
import type { UnitRow } from '../[id]/model';

export const unitExportColumns: ExportColumnConfig<UnitRow>[] = [
  {
    key: 'date',
    header: 'Дата',
    getValue: (row) => formatDateToDDMMYYYY(row.date),
  },
  {
    key: 'nmId',
    header: 'SKU',
  },
  {
    key: 'barcode',
    header: 'Штрихкод',
    getValue: (row) => row.barcodes?.[0]?.barcode ?? '',
  },
  {
    key: 'vendorCode',
    header: 'Артикул продавца',
  },
  {
    key: 'subjectName',
    header: 'Категория',
  },
  {
    key: 'sebesRub',
    header: 'Закупка',
    getValue: (row) => formatCurrencyRub(row.sebesRub),
  },
  {
    key: 'markirovkaRub',
    header: 'Маркировка',
    getValue: (row) => formatCurrencyRub(row.markirovkaRub),
  },
  {
    key: 'additionalCosts',
    header: 'Доп. расходы',
    getValue: (row) => formatCurrencyRub(row.additionalCosts),
  },
  {
    key: 'taxType',
    header: 'Тип налога',
  },
  {
    key: 'tax',
    header: 'Налог, %',
    getValue: (row) => formatPercent(row.tax),
  },
  {
    key: 'vatPerc',
    header: 'НДС, %',
    getValue: (row) => formatPercent(row.vatPerc),
  },
  {
    key: 'percMp',
    header: 'Итоговый % МП',
    getValue: (row) => formatPercent(row.percMp),
  },
  {
    key: 'deliveryMpWithBuyoutRub',
    header: 'Логистика МП с % выкупа (финотчет)',
    getValue: (row) => formatCurrencyRub(row.deliveryMpWithBuyoutRub),
  },
  {
    key: 'hranenieRub',
    header: 'Хранение, итог',
    getValue: (row) => formatCurrencyRub(row.hranenieRub),
  },
  {
    key: 'priemkaRub',
    header: 'Приёмка 1 шт, средний 90Д',
    getValue: (row) => formatCurrencyRub(row.priemkaRub),
  },
];


import { formatPercent } from '@/utils/format';
import ItemColumn from '../ui/ItemColumn/ItemColumn';
import SearchCell from '../ui/SearchCell/SearchCell';
import SkuCell from '../ui/SkuCell/SkuCell';
import TagsCell from '../ui/TagsCell/TagsCell';
import advertisingExpensesCalculation from './advertisingExpensesCalculation';
import cardConversions14d from './cardConversions14d';
import coreFinancialMetrics from './coreFininancialMetrics';
import CRRCalculation from './CRRCalculation';
import finalFinancesWithoutCRR from './finalFinancesWithoutCRR';
import marginCalculationWithCRR from './marginCalculationWithCRR';
import marginCalculationWithoutCRR from './marginCalculationWithoutCRR';
import maximumValuesCalculation from './maximumValuesCalculation';
import operationalCostsLogistics from './operationalCostsLogistics';
import { columnHelper, separator, WIDTHS } from './utils';

 
const defaultColumns = [
  columnHelper.accessor((row) => `${row.subjectName} ${row.title}`, {
    id: 'title',
    header: 'Товар',
    size: WIDTHS.XL4,
    cell: ({ row }) => <ItemColumn row={row} />,
    meta: {
      thStyles: () => ({ background: 'rgb(241, 241, 244)' }),
      tdClassName: 'bg-[#f8f8f8]',
    },
  }),
  columnHelper.accessor('nmId', {
    header: 'SKU',
    size: WIDTHS.XL,
    cell: ({ row, getValue }) => {
      return (
        <SkuCell
          nmId={getValue()}
          productOptions={row.original.barcodes || []}
          index={row.index}
        />
      );
    },
    meta: {
      thStyles: () => ({ background: 'rgb(241, 241, 244)' }),
      tdClassName: 'bg-[#f8f8f8]',
    },
  }),
  columnHelper.accessor('tags', {
    header: 'Теги',
    size: WIDTHS.XL2,
    cell: ({ row }) => {
      return <TagsCell row={row.original} />;
    },
    meta: {
      tdStyles: () => ({ background: '#ffffff' }),
    },
  }),
  columnHelper.accessor('searchPercent', {
    header: '% поиска',
    size: WIDTHS.SM,
    cell: ({ getValue }) => formatPercent(getValue()),
  }),
  columnHelper.accessor('searchKeys', {
    header: 'Запросы для отслеживания',
    id: 'searchKeys',
    size: WIDTHS.XL4,
    cell: ({ row }) => {
      return <SearchCell row={row.original} />;
    },
    meta: {
      tdStyles: () => ({ background: '#ffffff' }),
    },
  }),

  separator('separator-1'),

  ...operationalCostsLogistics,
  separator('separator-2'),

  ...coreFinancialMetrics,

  separator('expenses-separator'),

  ...finalFinancesWithoutCRR,

  separator('finalFinancesWithoutCRR-separator'),

  ...advertisingExpensesCalculation,

  separator('finances_rk'),

  cardConversions14d,

  separator('promoPerc-separator'),

  maximumValuesCalculation,

  separator('maxDrr-separator'),

  marginCalculationWithoutCRR,

  separator('unitRoi'),

  marginCalculationWithCRR,

  separator('maxClickPrice'),

  CRRCalculation,
];

export default defaultColumns;

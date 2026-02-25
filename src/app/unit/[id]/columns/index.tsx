import { formatPercent } from '@/utils/format';
import ItemColumn from '../ui/ItemColumn/ItemColumn';
import SearchCell from '../ui/SearchCell/SearchCell';
import { TagList } from '@/features/tag-list';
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
    size: 236,
    cell: ({ row }) => <ItemColumn row={row} />,
    meta: {
      thStyles: () => ({ background: 'rgb(241, 241, 244)' }),
      tdClassName: 'bg-[#f8f8f8]',
    },
  }),
  // TODO: Добавить значения
  columnHelper.accessor(() => '', {
    header: 'Ответственный',
    size: WIDTHS.XL2,
    cell: ({ getValue }) => getValue(),
  }),
  columnHelper.accessor('tags', {
    header: 'Теги',
    size: WIDTHS.XL2,
    cell: ({ row }) => {
      const { sid, nmId, tags } = row.original
      return <TagList 
        sid={sid}
        nmId={nmId}
        list={tags}
      />;
    },
    meta: {
      // TODO: replace font-size to TagList component
      tdStyles: () => ({ background: '#ffffff' , fontSize: 12}),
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

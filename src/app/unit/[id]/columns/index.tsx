import { TagList } from '@/features/tag-list';
import type { ColumnDef } from '@tanstack/react-table';
import type { UnitRow } from '../model';
import ActiveSkuCell from '../ui/ActiveSkuCell';
import ItemColumn from '../ui/ItemColumn/ItemColumn';
import advertisingExpensesCalculation from './advertisingExpensesCalculation';
import cardConversions14d from './cardConversions14d';
import { defaultThStyles } from './consts';
import coreFinancialMetrics from './coreFininancialMetrics';
import CRRCalculation from './CRRCalculation';
import finalFinancesWithoutCRR from './finalFinancesWithoutCRR';
import marginCalculationWithCRR from './marginCalculationWithCRR';
import marginCalculationWithoutCRR from './marginCalculationWithoutCRR';
import maximumValuesCalculation from './maximumValuesCalculation';
import operationalCostsLogistics from './operationalCostsLogistics';
import { columnHelper, separator, WIDTHS } from './utils';

const defaultColumns = [
  columnHelper.accessor('isActive', {
    header: 'Актив',
    size: 60,
    cell: ({ row }) => <ActiveSkuCell row={row.original} />,
    meta: {
      thStyles: defaultThStyles,
    },
  }),
  columnHelper.accessor((row) => `${row.subjectName} ${row.title}`, {
    id: 'title',
    header: 'Товар',
    size: 236,
    enableSorting: true,
    enableHiding: false,
    cell: ({ row, table }) => <ItemColumn table={table} row={row} />,
    meta: {
      thStyles: defaultThStyles,
      tdClassName: 'bg-[#f8f8f8]',
      showSortIcon: true,
    },
  }),
  // TODO: Вернуть колонку и добавить для неё вывод значения
  // columnHelper.accessor(() => '', {
  //   header: 'Ответственный',
  //   size: WIDTHS.XL2,
  //   cell: ({ getValue }) => getValue(),
  // }),
  columnHelper.accessor('tags', {
    header: 'Теги',
    size: WIDTHS.XL2,
    enableSorting: true,
    cell: ({ row, table }) => {
      const { sid, nmId, tags } = row.original;
      const safeTags =
        (tags || [])
          .filter((tag) => tag?.id !== null && tag?.id !== undefined)
          .map((tag) => ({ id: tag.id as number | string, name: tag.name })) || [];
      const onTagsChange = (table.options.meta as { onTagsChange?: () => void } | undefined)
        ?.onTagsChange;

      return <TagList sid={sid} nmId={nmId} list={safeTags} onTagsChange={onTagsChange} />;
    },
    meta: {
      isEditable: true,
      thStyles: defaultThStyles,
      // TODO: replace font-size to TagList component
      tdStyles: () => ({ fontSize: 12 }),
      showSortIcon: true,
    },
  }),
  //TODO перенести в новый блок когда появится поле для колонки % полок
  // columnHelper.accessor('searchPercent', {
  //   header: '% поиска',
  //   size: WIDTHS.SM,
  //   cell: ({ getValue }) => formatPercent(getValue()),
  //   meta: {
  //     thStyles: defaultThStyles,
  //   },
  // }),
  // TODO: Вернуть, когда бэк будет готов
  // columnHelper.accessor('searchKeys', {
  //   header: 'Запросы для отслеживания',
  //   id: 'searchKeys',
  //   size: WIDTHS.XL4,
  //   cell: ({ row }) => {
  //     return <SearchCell row={row.original} />;
  //   },
  //   meta: {
  //     isEditable: true,
  //     thStyles: defaultThStyles,
  //   },
  // }),

  separator('separator-1'),

  ...operationalCostsLogistics,
  separator('separator-2'),

  ...coreFinancialMetrics,

  separator('expenses-separator'),

  ...finalFinancesWithoutCRR,

  separator('finalFinancesWithoutCRR-separator'),

  ...advertisingExpensesCalculation,

  separator('finances_rk'),

  ...cardConversions14d,

  separator('promoPerc-separator'),

  maximumValuesCalculation,

  separator('maxDrr-separator'),

  marginCalculationWithoutCRR,

  separator('unitRoi'),

  marginCalculationWithCRR,

  separator('maxClickPrice'),

  CRRCalculation,
] as ColumnDef<UnitRow>[];

export default defaultColumns;

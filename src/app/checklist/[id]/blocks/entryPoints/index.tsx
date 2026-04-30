import type { ColumnDef, TableMeta } from '@tanstack/react-table';
import { columnHelper } from '@/app/checklist/[id]/columns/utils';
import { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import { ChecklistTableBlock } from '../types';
import { formatCurrencyRubNullable, formatValueOrDash } from '@/utils/format';
import { COLOR_SCALES } from '@/shared/ui/table/cells/colorScale';
import clsx from 'clsx';
import { CELL_FORMAT } from '@/app/planning/month/[id]/blocks/constants';
import { getChecklistSummary, renderSortableHeaderTitle, renderSummaryHeader } from '../drr/utils';
import { ColumnHeaderBadge } from '@/shared/ui/table/plugins/ColumnHeaderBadge';
import { ChecklistSummary } from '../../model/checklist.types';

type EntryPointsTableMeta = TableMeta<ChecklistRow> & {
  checklistSummary?: ChecklistSummary;
  orderPricePolki?: string;
  orderPriceSearch?: string;
  cartPricePolki?: string;
  cartPriceSearch?: string;
};

const STYLES = {
  headerSub: 'h-8.75 flex items-center justify-center font-medium text-sm leading-[100%]',
  cell: 'w-full h-full flex items-center justify-center',
} as const;

const colorScale = (value: number | undefined) =>
  value == null ? undefined : COLOR_SCALES.checklist([0, 1])(value);

const MAX_CART_PRICE_POLKI_TOOLTIP_TEXT =
  'MAX цена корзины Полки. \nПредельная стоимость привлечения добавления товара в корзину без выхода в убыток.';
const MAX_CART_PRICE_SEARCH_TOOLTIP_TEXT =
  'MAX цена корзины Поиск. \nПредельная стоимость привлечения добавления товара в корзину без выхода в убыток.';
const MAX_ORDER_PRICE_POLKI_TOOLTIP_TEXT =
  'MAX цена заказа Полки. \nПредельная стоимость привлечения одного заказа без выхода в убыток.';
const MAX_ORDER_PRICE_SEARCH_TOOLTIP_TEXT =
  'MAX цена заказа Поиск. \nПредельная стоимость привлечения одного заказа без выхода в убыток.';

const cartPricePolkiColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'cartPricePolki',
  header: (ctx) => {
    const headerBgClass = 'bg-green-50';
    const headerClass = clsx(headerBgClass, STYLES.headerSub);

    return (
      <div className="relative flex flex-col h-full w-full" data-column-id="openCardCount">
        <ColumnHeaderBadge
          color="var(--color-danger-500)"
          title="MAX"
          tooltipText={MAX_ORDER_PRICE_POLKI_TOOLTIP_TEXT}
          value={(ctx.table.options.meta as EntryPointsTableMeta)?.orderPricePolki ?? '—'}
        />
        <div className={clsx(headerClass, 'border-b! border-gray-300!')}>
          {renderSortableHeaderTitle(
            'Полки',
            ctx.column.getIsSorted() || 'none',
            ctx.column.getCanSort(),
          )}
        </div>
        <div className={clsx(headerClass)}>
          {renderSummaryHeader(
            getChecklistSummary(ctx.table.options.meta),
            'cartPricePolki',
            CELL_FORMAT.RUB,
            2,
          )}
        </div>
      </div>
    );
  },
  size: 80,
  meta: {
    thClassName:
      'overflow-visible [&::before]:hidden border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdStyles: (row) => ({
      background: colorScale(row.entryPoints?.cartPricePolki?.gradientValue),
    }),
    tdClassName: 'p-0!',
    tooltipText: 'Данные из листа "Точки Входа”',
  },
  cell: ({ row }) => {
    return (
      <div className="w-full h-full flex gap-2.5 justify-center items-center">
        {formatValueOrDash(row.original.entryPoints?.cartPricePolki?.value, (v) =>
          formatCurrencyRubNullable(v, 2, 2),
        )}
      </div>
    );
  },
});

const cartPriceSearchColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'cartPriceSearch',
  header: (ctx) => {
    const headerBgClass = 'bg-green-50';
    const headerClass = clsx(headerBgClass, STYLES.headerSub);

    return (
      <div className="relative flex flex-col h-full w-full" data-column-id="openCardCount">
        <ColumnHeaderBadge
          color="var(--color-danger-500)"
          title="MAX"
          tooltipText={MAX_ORDER_PRICE_SEARCH_TOOLTIP_TEXT}
          value={(ctx.table.options.meta as EntryPointsTableMeta)?.orderPriceSearch ?? '—'}
        />
        <div className={clsx(headerClass, 'border-b! border-gray-300!')}>
          {renderSortableHeaderTitle(
            'Поиск',
            ctx.column.getIsSorted() || 'none',
            ctx.column.getCanSort(),
          )}
        </div>
        <div className={clsx(headerClass)}>
          {renderSummaryHeader(
            getChecklistSummary(ctx.table.options.meta),
            'cartPriceSearch',
            CELL_FORMAT.RUB,
            0,
          )}
        </div>
      </div>
    );
  },
  size: 80,
  meta: {
    thClassName:
      'overflow-visible [&::before]:hidden border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdStyles: (row) => ({
      background: colorScale(row.entryPoints?.cartPriceSearch?.gradientValue),
    }),
    tdClassName: 'p-0! bg-white!',
    tooltipText: 'Данные из листа "Точки Входа”',
  },
  cell: ({ row }) => {
    return (
      <div className="w-full h-full flex gap-2.5 justify-center items-center">
        {formatValueOrDash(row.original.entryPoints?.cartPriceSearch?.value, (v) =>
          formatCurrencyRubNullable(v, 2, 2),
        )}
      </div>
    );
  },
});

const cartPriceColumn = columnHelper.group({
  id: 'cartPrice',
  header: 'Цена корзины',
  meta: {
    thClassName:
      'bg-green-50! [&::before]:hidden border-b! border-b-gray-300! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
  },
  columns: [cartPricePolkiColumn, cartPriceSearchColumn],
});

const orderPricePolkiColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'orderPricePolki',
  header: (ctx) => {
    const headerBgClass = 'bg-green-50';
    const headerClass = clsx(headerBgClass, STYLES.headerSub);

    return (
      <div className="relative flex flex-col h-full w-full" data-column-id="openCardCount">
        <ColumnHeaderBadge
          color="var(--color-danger-500)"
          title="MAX"
          tooltipText={MAX_CART_PRICE_POLKI_TOOLTIP_TEXT}
          value={(ctx.table.options.meta as EntryPointsTableMeta)?.cartPricePolki ?? '—'}
        />
        <div className={clsx(headerClass, 'border-b! border-gray-300!')}>
          {renderSortableHeaderTitle(
            'Полки',
            ctx.column.getIsSorted() || 'none',
            ctx.column.getCanSort(),
          )}
        </div>
        <div className={clsx(headerClass)}>
          {renderSummaryHeader(
            getChecklistSummary(ctx.table.options.meta),
            'orderPricePolki',
            CELL_FORMAT.RUB,
            2,
          )}
        </div>
      </div>
    );
  },
  size: 80,
  meta: {
    thClassName:
      'overflow-visible [&::before]:hidden border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdStyles: (row) => ({
      background: colorScale(row.entryPoints?.orderPricePolki?.gradientValue),
    }),
    tdClassName: 'p-0!',
    tooltipText: 'Данные из листа "Точки Входа”',
  },
  cell: ({ row }) => {
    return (
      <div className="w-full h-full flex gap-2.5 justify-center items-center">
        {formatValueOrDash(row.original.entryPoints?.orderPricePolki?.value, (v) =>
          formatCurrencyRubNullable(v, 2, 2),
        )}
      </div>
    );
  },
});

const orderPriceSearchColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'orderPriceSearch',
  header: (ctx) => {
    const headerBgClass = 'bg-green-50';
    const headerClass = clsx(headerBgClass, STYLES.headerSub);

    return (
      <div className="relative flex flex-col h-full w-full" data-column-id="openCardCount">
        <ColumnHeaderBadge
          color="var(--color-danger-500)"
          title="MAX"
          tooltipText={MAX_CART_PRICE_SEARCH_TOOLTIP_TEXT}
          value={(ctx.table.options.meta as EntryPointsTableMeta)?.cartPriceSearch ?? '—'}
        />
        <div className={clsx(headerClass, 'border-b! border-gray-300!')}>
          {renderSortableHeaderTitle(
            'Поиск',
            ctx.column.getIsSorted() || 'none',
            ctx.column.getCanSort(),
          )}
        </div>
        <div className={clsx(headerClass)}>
          {renderSummaryHeader(
            getChecklistSummary(ctx.table.options.meta),
            'orderPriceSearch',
            CELL_FORMAT.RUB,
            0,
          )}
        </div>
      </div>
    );
  },
  size: 80,
  meta: {
    thClassName:
      'overflow-visible [&::before]:hidden border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdStyles: (row) => ({
      background: colorScale(row.entryPoints?.orderPriceSearch?.gradientValue),
    }),
    tdClassName: 'p-0! bg-white!',
    tooltipText: 'Данные из листа "Точки Входа”',
  },
  cell: ({ row }) => {
    return (
      <div className="w-full h-full flex gap-2.5 justify-center items-center">
        {formatValueOrDash(row.original.entryPoints?.orderPriceSearch?.value, (v) =>
          formatCurrencyRubNullable(v, 2, 2),
        )}
      </div>
    );
  },
});

const orderPriceColumn = columnHelper.group({
  id: 'orderPrice',
  header: 'Цена заказа',
  meta: {
    thClassName:
      'bg-green-50! [&::before]:hidden border-b! border-b-gray-300! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
  },
  columns: [orderPricePolkiColumn, orderPriceSearchColumn],
});

const COLUMNS = [cartPriceColumn, orderPriceColumn];
const LEAF_COLUMNS_IDS = [
  cartPricePolkiColumn.id!,
  cartPriceSearchColumn.id!,
  orderPricePolkiColumn.id!,
  orderPriceSearchColumn.id!,
] as const;

export const entryPointsBlock: ChecklistTableBlock<ChecklistRow> = {
  id: 'entryPoints',
  section: {
    id: 'entryPoints_section',
    label: 'Остатки',
    barColor: 'var(--color-green-50)',
    defaultExpanded: true,
    barHeaderHeight: 105,
    columnIds: LEAF_COLUMNS_IDS,
  },
  columns: COLUMNS,
};

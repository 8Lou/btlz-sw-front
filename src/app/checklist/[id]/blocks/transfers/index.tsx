import { columnHelper } from '@/app/checklist/[id]/columns/utils';
import { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import { type ColumnDef } from '@tanstack/react-table';
import { ChecklistTableBlock } from '../types';
import { COLOR_SCALES } from '@/shared/ui/table/cells/colorScale';
import { formatCurrencyRub, formatNumber } from '@/utils/format';

const transfersScale = COLOR_SCALES.checklistWarning([0, 1]);

const inWayToClientColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'inWayToClient',
  header: 'Едет к клиенту',
  size: 80,
  meta: {
    thClassName:
      '[&::before]:hidden bg-purple-100 border-l! border-l-gray-600! border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdClassName: 'border-l! border-l-gray-600! p-0!',
    tooltipText: 'Количество товара в пути к клиенту накопительным итогом по дням',
  },
  cell: ({ row }) => {
    return (
      <div className="w-full h-full flex gap-2.5 justify-center items-center overflow-hidden">
        {formatNumber(row.original.inWayToClient, 0)}
      </div>
    );
  },
});

const inWayFromClientColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'inWayFromClient',
  header: 'Едет от клиента',
  size: 80,
  meta: {
    thClassName:
      '[&::before]:hidden bg-purple-100 border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdClassName: 'p-0!',
    tooltipText: 'Количество товара в пути от клиента на склад накопительным итогом по дням',
  },
  cell: ({ row }) => {
    return (
      <div className="w-full h-full flex gap-2.5 justify-center items-center overflow-hidden">
        {formatNumber(row.original.inWayFromClient, 0)}
      </div>
    );
  },
});

const returnsPlanColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'returnsPlan',
  header: 'План возврата',
  size: 80,
  meta: {
    thClassName:
      '[&::before]:hidden bg-purple-100 border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdClassName: 'p-0!',
    tooltipText: 'Сколько планово должно вернуться на склад накопительным итогом по дням',
  },
  cell: ({ row }) => {
    return (
      <div className="w-full h-full flex gap-2.5 justify-center items-center overflow-hidden">
        {formatNumber(row.original.returnsPlan, 0)}
      </div>
    );
  },
});

const stocksTotalColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'stocksTotal',
  header: 'Итого в остатках',
  size: 80,
  meta: {
    thClassName:
      '[&::before]:hidden bg-purple-100 border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdClassName: 'p-0!',
    tooltipText: 'Общая сумма остатков в штуках с учетом плана возврата',
    tdStyles: (row) => ({
      background: transfersScale(row.stocksTotal.gradientValue),
    }),
  },
  cell: ({ row }) => {
    return (
      <div className="w-full h-full flex gap-2.5 justify-center items-center overflow-hidden">
        {formatNumber(row.original.stocksTotal.value, 0)}
      </div>
    );
  },
});

const stocksRubColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'stocksRub',
  header: 'Сумма в остатках',
  size: 80,
  meta: {
    thClassName:
      '[&::before]:hidden bg-purple-100 border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdClassName: 'p-0!',
    tooltipText: 'Фактические остатки, доступные к заказу, накопительным итогом по дням в рублях',
  },
  cell: ({ row }) => {
    return (
      <div className="w-full h-full flex gap-2.5 justify-center items-center overflow-hidden">
        {formatCurrencyRub(row.original.stocksRub, 0)}
      </div>
    );
  },
});

const returnsPlanRubColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'returnsPlanRub',
  header: 'Сумма в плане возврата',
  size: 80,
  meta: {
    thClassName:
      '[&::before]:hidden bg-purple-100 border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdClassName: 'p-0!',
    tooltipText: 'Сколько планово должно вернуться на склад на каждый день в рублях',
  },
  cell: ({ row }) => {
    return (
      <div className="w-full h-full flex gap-2.5 justify-center items-center overflow-hidden">
        {formatCurrencyRub(row.original.returnsPlanRub, 0)}
      </div>
    );
  },
});

const allStocksRubColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'allStocksRub',
  header: 'Итого в остатках, руб.',
  size: 80,
  meta: {
    thClassName:
      '[&::before]:hidden bg-purple-100 border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdClassName: 'p-0!',
    tooltipText: 'Общая сумма остатков в рублях с учетом плана возврата',
    tdStyles: (row) => ({
      background: transfersScale(row.allStocksRub.gradientValue),
    }),
  },
  cell: ({ row }) => {
    return (
      <div className="w-full h-full flex gap-2.5 justify-center items-center overflow-hidden">
        {formatCurrencyRub(row.original.allStocksRub.value, 0)}
      </div>
    );
  },
});

const COLUMNS = [
  inWayToClientColumn,
  inWayFromClientColumn,
  returnsPlanColumn,
  stocksTotalColumn,
  stocksRubColumn,
  returnsPlanRubColumn,
  allStocksRubColumn,
];

export const transfersBlock: ChecklistTableBlock<ChecklistRow> = {
  id: 'transfers',
  columns: COLUMNS,
};

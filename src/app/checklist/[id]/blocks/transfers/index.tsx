import { columnHelper } from '@/app/checklist/[id]/columns/utils';
import { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import { Row, type ColumnDef } from '@tanstack/react-table';
import { ChecklistTableBlock } from '../types';
import { COLOR_SCALE_COLORS, COLOR_SCALES } from '@/shared/ui/table/cells/colorScale';
import {
  formatCurrencyRub,
  formatCurrencyRubNullable,
  formatNumber,
  formatValueOrDash,
} from '@/utils/format';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import { useBuyoutStore } from './useBuyoutStore';
import { InfoTooltip } from '@/shared/ui/tooltip';

const stocksEnoughForScale = COLOR_SCALES.threshold([
  { equals: 0, color: COLOR_SCALE_COLORS.text.white },
  { lt: 7, color: COLOR_SCALE_COLORS.token.red600 },
  { lte: 15, color: COLOR_SCALE_COLORS.cell.negative },
  { lte: 30, color: COLOR_SCALE_COLORS.cell.warning },
  { lte: 50, color: COLOR_SCALE_COLORS.token.mint150 },
  { gt: 50, color: COLOR_SCALE_COLORS.cell.negative },
]);

const greenScale = COLOR_SCALES.checklistWhiteToGreen([0, 1]);
const transfersScale = COLOR_SCALES.checklistWarning([0, 1]);

const inWayToClientColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'inWayToClient',
  header: 'Едет к клиенту',
  size: 80,
  meta: {
    thClassName:
      '[&::before]:hidden bg-purple-100 border-l! border-l-gray-600! border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdClassName: 'border-l! border-l-gray-600! p-0! bg-white!',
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
    tdClassName: 'p-0! bg-white!',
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
    tdClassName: 'p-0! bg-white!',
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
      background: transfersScale(row.stocksTotal?.gradientValue ?? 0),
    }),
  },
  cell: ({ row }) => {
    return (
      <div className="w-full h-full flex gap-2.5 justify-center items-center overflow-hidden">
        {formatValueOrDash(
          typeof row.original.stocksTotal?.value === 'number'
            ? row.original.stocksTotal.value
            : null,
          (v) => formatNumber(v, 0),
        )}
      </div>
    );
  },
});

const stocksRubColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'stocksRub',
  header: 'Сумма в остатках',
  size: 100,
  meta: {
    thClassName:
      '[&::before]:hidden bg-purple-100 border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdClassName: 'p-0! bg-white!',
    tooltipText: 'Фактические остатки, доступные к заказу, накопительным итогом по дням в рублях',
  },
  cell: ({ row }) => {
    return (
      <div className="w-full h-full flex gap-2.5 justify-center items-center overflow-hidden">
        {formatValueOrDash(row.original.stocksRub, (v) => formatCurrencyRubNullable(v, 0, 0))}
      </div>
    );
  },
});

const returnsPlanRubColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'returnsPlanRub',
  header: 'Сумма в плане возврата',
  size: 100,
  meta: {
    thClassName:
      '[&::before]:hidden bg-purple-100 border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdClassName: 'p-0! bg-white!',
    tooltipText: 'Сколько планово должно вернуться на склад на каждый день в рублях',
  },
  cell: ({ row }) => {
    return (
      <div className="w-full h-full flex gap-2.5 justify-center items-center overflow-hidden">
        {formatValueOrDash(row.original.returnsPlanRub, (v) => formatCurrencyRubNullable(v, 0, 0))}
      </div>
    );
  },
});

const allStocksRubColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'allStocksRub',
  header: 'Итого в остатках, руб.',
  size: 100,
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
        {formatValueOrDash(
          typeof row.original.allStocksRub?.value === 'number'
            ? row.original.allStocksRub.value
            : null,
          (v) => formatCurrencyRub(v, 0),
        )}
      </div>
    );
  },
});

const stocksTurnoverTooltip = `Чекбокс влияет на показатель оборачиваемости (хватит на)

Вкл - оборачиваемость рассчитывается на основе планируемых выкупов и остатков, с учётом плана возвратов

Выкл - оборачиваемость рассчитывается на основе заказов, без учета % выкупа, на основе фактических остатков на складах

Необходимо для быстрого анализа поставок

Например:
- С выключенным чекбокосм показывает остатков на 2 дня
- С включенным, при низком % выкупа оказывается, что хватит ещё на 20 дней. Но когда приедут эти отмены - непонятно.`;

const StocksTurnoverHeader = () => {
  const withBuyoutPercent = useBuyoutStore((s) => s.withBuyoutPercent);
  const setWithBuyoutPercent = useBuyoutStore((s) => s.setWithBuyoutPercent);
  return (
    <div className="flex gap-1.5 items-center">
      <Checkbox size="sm" checked={withBuyoutPercent} onChange={setWithBuyoutPercent} />
      <InfoTooltip text={stocksTurnoverTooltip} textWrap position="bottom">
        Учесть % выкупа
      </InfoTooltip>
    </div>
  );
};

const StocksEnoughForCell = ({ row }: { row: Row<ChecklistRow> }) => {
  const withBuyoutPercent = useBuyoutStore((s) => s.withBuyoutPercent);

  const value = withBuyoutPercent
    ? row.original.stocksEnoughForWithBuyoutPerc?.value
    : row.original.stocksEnoughFor?.value;

  return (
    <div
      className="w-full h-full flex gap-2.5 justify-center items-center overflow-hidden"
      style={{ background: stocksEnoughForScale(typeof value === 'number' ? value : 0) }}
    >
      {formatValueOrDash(typeof value === 'number' ? value : null, (v) => formatNumber(v, 1))}
    </div>
  );
};

const stocksTurnoverGroupColumn: ColumnDef<ChecklistRow> = columnHelper.group({
  id: 'stocksTurnover',
  header: StocksTurnoverHeader,
  meta: {
    thClassName:
      '[&::before]:hidden bg-purple-100 border-l! border-l-gray-600! border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tooltipText: true,
  },
  columns: [
    columnHelper.display({
      id: 'ordersDyn',
      header: 'Скор. заказов 7Д',
      size: 80,
      meta: {
        thClassName:
          '[&::before]:hidden bg-purple-100 border-l! border-l-gray-600! border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
        tdClassName: 'p-0! border-l! border-l-gray-600!',
        tooltipText: 'Скорость заказов за крайние 7 дней накопительным итогом по дням',
        tdStyles: (row) => ({
          background: greenScale(row.ordersDyn?.gradientValue ?? 0),
        }),
      },
      cell: ({ row }) => {
        return (
          <div className="w-full h-full flex gap-2.5 justify-center items-center overflow-hidden">
            {formatValueOrDash(
              typeof row.original.ordersDyn?.value === 'number'
                ? row.original.ordersDyn.value
                : null,
              (v) => formatNumber(v, 2),
            )}
          </div>
        );
      },
    }),
    columnHelper.display({
      id: 'stocksEnoughForWithBuyoutPerc',
      header: 'Хватит на, дн.',
      size: 80,
      meta: {
        thClassName:
          '[&::before]:hidden bg-purple-100 border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
        tdClassName: 'p-0!',
        tooltipText:
          'На сколько дней хватит фактических остатков на складе с учетом скорости продаж.\n' +
          '\n' +
          'Оборачиваемость - другими словами\n',
      },
      cell: StocksEnoughForCell,
    }),
  ],
});

const COLUMNS = [
  inWayToClientColumn,
  inWayFromClientColumn,
  returnsPlanColumn,
  stocksTotalColumn,
  stocksRubColumn,
  returnsPlanRubColumn,
  allStocksRubColumn,
  stocksTurnoverGroupColumn,
];

export const transfersBlock: ChecklistTableBlock<ChecklistRow> = {
  id: 'transfers',
  columns: COLUMNS,
};

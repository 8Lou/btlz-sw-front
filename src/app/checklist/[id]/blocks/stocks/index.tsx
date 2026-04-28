import { columnHelper } from '@/app/checklist/[id]/columns/utils';
import { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import { type ColumnDef } from '@tanstack/react-table';
import { ChecklistTableBlock } from '../types';
import { buildRegionColumn } from './columnBuilder';
import { REGIONS } from './consts';
import { COLOR_SCALES } from '@/shared/ui/table/cells/colorScale';
import { formatNumber, formatPercent, formatValueOrDash } from '@/utils/format';

const localizationScale = COLOR_SCALES.unit([0, 1]);

const localizationColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'localization',
  header: '% Локализа\nции',
  size: 80,
  meta: {
    thClassName:
      '[&::before]:hidden bg-purple-100 border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdClassName: 'p-0! bg-white!',
    tooltipText:
      'Средний % локальных заказов (заказ с того же региона, что и склад) за крайние 14 дней.\n\nЧем выше показатель - тем лучше загружены склады и тем легче вам подниматься по ключевым запросам в ТОП',
    tdStyles: (row) => ({
      background: localizationScale(row.localization?.gradientValue ?? 0),
    }),
  },
  cell: ({ row }) => {
    return (
      <div className="w-full h-full flex gap-2.5 justify-center items-center overflow-hidden">
        {formatValueOrDash(
          typeof row.original.localization?.value === 'number'
            ? row.original.localization.value
            : null,
          (v) => formatPercent(v, 1),
        )}
      </div>
    );
  },
});

const stocksColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'stocks',
  header: 'Остатки на складах',
  size: 80,
  meta: {
    thClassName:
      '[&::before]:hidden border-l! border-l-gray-600! bg-purple-100 border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdClassName: 'p-0! border-l! border-l-gray-600! bg-white!',
    tooltipText: 'Фактические остатки, доступные к заказу, на каждый день в штуках',
  },
  cell: ({ row }) => {
    return (
      <div className="w-full h-full flex gap-2.5 justify-center items-center overflow-hidden">
        {formatNumber(row.original.stocks)}
      </div>
    );
  },
});

const REGION_COLUMNS = REGIONS.map(buildRegionColumn);
const COLUMNS = [localizationColumn, ...REGION_COLUMNS, stocksColumn];
const STOCKS_SECTION_LEAF_COLUMN_IDS = [
  ...REGION_COLUMNS.map((c) => c.columns!.map((c) => c.id!)).flat(),
];

export const stocksBlock: ChecklistTableBlock<ChecklistRow> = {
  id: 'stocks',
  section: {
    id: 'stocks_section',
    label: 'Остатки',
    barColor: 'var(--color-purple-100)',
    defaultExpanded: true,
    barHeaderHeight: 105,
    columnIds: STOCKS_SECTION_LEAF_COLUMN_IDS,
  },
  columns: COLUMNS,
};

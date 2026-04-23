/**
 * TODO: Структурно этот блок почти полностью скопирован с ../advertising-block
 * Не был вынесен в shared слой для сохранения KISS
 * В будущем должен быть проведен рефакторинг для сохранения DRY
 */

import { CELL_FORMAT } from '@/app/planning/month/[id]/blocks/constants';
import { formatPercent, formatNumber } from '@/utils/format';
import { ColumnDef, GroupColumnDef } from '@tanstack/react-table';
import clsx from 'clsx';
import { columnHelper } from '../../columns/utils';
import { REGIONS, REGION_RU } from './consts';
import { renderSummaryHeader, getChecklistSummary, renderSortableHeaderTitle } from './utils';
import { ChecklistRow } from '../../model/ChecklistRow';
import { ColorScaleFunction } from '@/shared/ui/table/cells/colorScale';

export const regionLocalizationSummaryScale: ColorScaleFunction = (value) => {
  if (value < 0.35) {
    return 'var(--color-cell-negative)';
  }
  if (value <= 0.7) {
    return 'var(--color-cell-warning)';
  }
  return '';
};

export const regionLocalizationScale: ColorScaleFunction = (value) => {
  if (value < 0.7) {
    return 'var(--color-cell-negative)';
  }
  //TODO var(--color-background) белый цвет, нужен рефактор по неймингу всех цветов
  return 'var(--color-background)';
};

const STYLES = {
  headerSub: 'h-8.75 flex items-center justify-center font-medium text-sm leading-[100%]',
} as const;

export const buildRegionLocalizationColumn: (
  region: (typeof REGIONS)[number],
) => ColumnDef<ChecklistRow> = (region) => {
  const localizationPropery: keyof ChecklistRow = `localizationPercent${region}`;

  return columnHelper.display({
    id: localizationPropery,
    header: (ctx) => {
      const headerBgClass = 'bg-purple-100';
      const headerClass = clsx(headerBgClass, STYLES.headerSub);
      const summary = renderSummaryHeader(
        getChecklistSummary(ctx.table.options.meta),
        localizationPropery,
        CELL_FORMAT.PERCENT,
        1,
      );

      const summaryStyles = (() => {
        const summary = getChecklistSummary(ctx.table.options.meta)?.[localizationPropery];

        if (summary === undefined) return {};

        return {
          background: regionLocalizationSummaryScale(summary),
        };
      })();

      return (
        <div className="relative flex flex-col h-full w-full" data-column-id="openCardCount">
          <div className={clsx(headerClass, 'border-b! border-b-gray-300!')}>
            {renderSortableHeaderTitle(
              '% Лок',
              ctx.column.getIsSorted() || 'none',
              ctx.column.getCanSort(),
            )}
          </div>
          <div className={clsx(headerClass)} style={summaryStyles}>
            {summary}
          </div>
        </div>
      );
    },
    size: 80,
    meta: {
      thClassName:
        '[&::before]:hidden border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
      tdClassName: 'p-0!',
      tooltipText:
        '% локальных заказов региона (заказ с того же региона, что и склад) за крайние 14 дней.',
      tdStyles: (row) => ({
        background: regionLocalizationScale(row[localizationPropery].gradientValue),
      }),
    },
    cell: ({ row }) => {
      return (
        <div className="w-full h-full flex gap-2.5 justify-center items-center">
          {formatPercent(row.original[localizationPropery].value, 1)}
        </div>
      );
    },
  });
};

export const buildRegionCountTotalColumn: (
  region: (typeof REGIONS)[number],
) => ColumnDef<ChecklistRow> = (region) => {
  const ordersCountTotalProperty: keyof ChecklistRow = `ordersCountTotal${region}`;

  return columnHelper.display({
    id: ordersCountTotalProperty,
    header: (ctx) => {
      const headerBgClass = 'bg-purple-100';
      const headerClass = clsx(headerBgClass, STYLES.headerSub);

      return (
        <div className="relative flex flex-col h-full w-full" data-column-id="openCardCount">
          <div className={clsx(headerClass, 'border-b! border-b-gray-300!')}>
            {renderSortableHeaderTitle(
              'Заказов',
              ctx.column.getIsSorted() || 'none',
              ctx.column.getCanSort(),
            )}
          </div>
          <div className={clsx(headerClass)}>
            {renderSummaryHeader(
              getChecklistSummary(ctx.table.options.meta),
              ordersCountTotalProperty,
              CELL_FORMAT.NUMBER,
              0,
            )}
          </div>
        </div>
      );
    },
    size: 80,
    meta: {
      thClassName:
        '[&::before]:hidden border-l! border-l-gray-600! border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
      tdClassName: 'p-0! border-l! border-l-gray-600! bg-white!',
      tooltipText: 'Количество заказов с конкретного региона, шт',
    },
    cell: ({ row }) => {
      return (
        <div className="w-full h-full flex gap-2.5 justify-center items-center">
          {formatNumber(row.original[ordersCountTotalProperty], 0)}
        </div>
      );
    },
  });
};

export const buildRegionColumn: (
  region: (typeof REGIONS)[number],
) => GroupColumnDef<ChecklistRow> = (region) => {
  return columnHelper.group({
    id: region,
    header: REGION_RU[region],
    meta: {
      thClassName:
        '[&::before]:hidden border-b! border-l! border-l-gray-600! bg-purple-100 border-b-gray-300! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    },
    columns: [buildRegionCountTotalColumn(region), buildRegionLocalizationColumn(region)],
  });
};

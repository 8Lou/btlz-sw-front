/**
 * TODO: Структурно этот блок почти полностью скопирован с ../advertising-block
 * Не был вынесен в shared слой для сохранения KISS
 * В будущем должен быть проведен рефакторинг для сохранения DRY
 */

import { CELL_FORMAT } from '@/app/planning/month/[id]/blocks/constants';
import { formatPercent, formatNumber, formatValueOrDash } from '@/utils/format';
import { ColumnDef, GroupColumnDef } from '@tanstack/react-table';
import clsx from 'clsx';
import { columnHelper } from '../../columns/utils';
import { REGIONS, REGION_RU } from './consts';
import { renderSummaryHeader, getChecklistSummary, renderSortableHeaderTitle } from './utils';
import { ChecklistRow } from '../../model/ChecklistRow';
import {
  COLOR_SCALE_COLORS,
  COLOR_SCALES,
  ColorScaleFunction,
} from '@/shared/ui/table/cells/colorScale';
import type { GradientValue } from '../../model/checklist.types';

export const regionLocalizationSummaryScale: ColorScaleFunction = COLOR_SCALES.threshold([
  { lt: 0.35, color: COLOR_SCALE_COLORS.cell.negative },
  { lte: 0.7, color: COLOR_SCALE_COLORS.cell.warning },
]);

export const regionLocalizationScale: ColorScaleFunction = COLOR_SCALES.threshold([
  { lt: 0.7, color: COLOR_SCALE_COLORS.cell.negative },
]);

const STYLES = {
  headerSub: 'h-8.75 flex items-center justify-center font-medium text-sm leading-[100%]',
} as const;

const isGradientValue = (value: unknown): value is GradientValue =>
  typeof value === 'object' &&
  value !== null &&
  'value' in value &&
  'gradientValue' in value &&
  typeof value.value === 'number' &&
  typeof value.gradientValue === 'number' &&
  Number.isFinite(value.value) &&
  Number.isFinite(value.gradientValue);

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
        background: regionLocalizationScale(
          isGradientValue(row[localizationPropery]) ? row[localizationPropery].gradientValue : 0,
        ),
      }),
    },
    cell: ({ row }) => {
      const localizationRaw = row.original[localizationPropery];
      const localizationValue = isGradientValue(localizationRaw) ? localizationRaw.value : null;
      return (
        <div className="w-full h-full flex gap-2.5 justify-center items-center">
          {formatValueOrDash(localizationValue, (v) => formatPercent(v, 1))}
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

import { columnHelper } from '@/app/checklist/[id]/columns/utils';
import { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import { TableMeta, type ColumnDef } from '@tanstack/react-table';
import { ChecklistTableBlock } from '../types';
import { formatNumber, formatValueOrDash } from '@/utils/format';
import { CELL_FORMAT } from '@/app/planning/month/[id]/blocks/constants';
import clsx from 'clsx';
import { renderSummaryHeader, getChecklistSummary, renderSortableHeaderTitle } from './utils';
import { ColumnHeaderBadge } from '@/shared/ui/table';
import { ChecklistSummary } from '../../model/checklist.types';
import {
  COLOR_SCALE_COLORS,
  COLOR_SCALES,
  getOrderedComparisonColor,
} from '@/shared/ui/table/cells/colorScale';

type RatingTableMeta = TableMeta<ChecklistRow> & {
  checklistSummary?: ChecklistSummary;
  conversionsCardRatingSubject: string;
  conversionsCardRatingSubjectRaw: number;
};

const STYLES = {
  header: 'h-17.5 flex items-center justify-center font-medium text-sm leading-[100%]',
  headerSub: 'h-8.5 flex items-center justify-center font-medium text-sm leading-[100%]',
} as const;

export const valuationCountScale = COLOR_SCALES.checklistNegative([0, 1]);

export const cardRatingHeaderScale = (value?: number, conversionValue?: number) => {
  return getOrderedComparisonColor(value, conversionValue, {
    greater: COLOR_SCALE_COLORS.className.cellPositive,
    less: COLOR_SCALE_COLORS.className.cellNegative,
    equal: COLOR_SCALE_COLORS.className.purple100,
  });
};

const valuationCountColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'valuationCount',
  header: 'Отзывы ниже 3 из 5, шт',
  size: 80,
  meta: {
    thClassName:
      '[&::before]:hidden border-l! border-l-gray-600! bg-purple-100 border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdClassName: 'p-0! border-l! border-l-gray-600!',
    tdStyles: (row) => ({
      background: valuationCountScale(row.valuationCount?.gradientValue ?? 0),
    }),
    tooltipText:
      'Сумма отзывов с оценкой 3* и ниже включительно, за крайние 5 отзывов.\nЕсли товар находится в склейке с другими товарами, то система будет учитывать отзывы именно из склейки - именно так, как видит покупатель',
  },
  cell: ({ row }) => {
    return (
      <div className="w-full h-full flex gap-2.5 justify-center items-center overflow-hidden">
        {formatValueOrDash(
          typeof row.original.valuationCount?.value === 'number'
            ? row.original.valuationCount.value
            : null,
          (v) => formatNumber(v, 0),
        )}
      </div>
    );
  },
});

const cardRatingColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'cardRating',
  header: (ctx) => {
    const meta = ctx.table.options.meta as RatingTableMeta;
    const headerBgClass = 'bg-purple-100';
    const headerSubBgClass = cardRatingHeaderScale(
      meta.checklistSummary?.cardRating,
      meta.conversionsCardRatingSubjectRaw,
    );
    const headerClass = clsx(headerBgClass, STYLES.header);
    const headerSubClass = clsx(headerSubBgClass, STYLES.headerSub);
    const summary = renderSummaryHeader(
      getChecklistSummary(meta),
      'cardRating',
      CELL_FORMAT.NUMBER,
      2,
    );

    return (
      <div className="relative flex flex-col h-full w-full" data-column-id="openCardCount">
        <div className="absolute top-8.5 w-full" data-column-id="openCardCount">
          <ColumnHeaderBadge
            color="var(--color-primary-500)"
            title="Рынок"
            value={meta?.conversionsCardRatingSubject ?? '—'}
            tooltipText={`Среднерыночный показатель рейтинга карточки товара, конкретно по категории выбранного товара.
                          Чем уже категория - тем точнее данные.
                          Например в категории "брюки" могут быть очень разные товары, но категория одна. А в категории "Вакууматоры" только вакууматоры и других схожих товаров нет.
                          Берем обезличенные данные от наших партнеров с десятками тысяч РК и статистикой из кабинетов ВБ.`}
          />
        </div>

        <div className={clsx(headerClass, 'border-b! border-b-gray-300!')}>
          {renderSortableHeaderTitle(
            'Рейтинг',
            ctx.column.getIsSorted() || 'none',
            ctx.column.getCanSort(),
          )}
        </div>
        <div className={clsx(headerSubClass)}>{summary}</div>
      </div>
    );
  },
  size: 80,
  meta: {
    thClassName:
      '[&::before]:hidden overflow-visible bg-purple-100 border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdClassName: 'p-0!',
    tooltipText: 'Рейтинг товара по отзывам',
  },
  cell: ({ row }) => {
    return (
      <div className="w-full h-full flex gap-2.5 justify-center items-center overflow-hidden bg-white!">
        {formatNumber(row.original.cardRating, 2)}
      </div>
    );
  },
});

export const ratingBlock: ChecklistTableBlock<ChecklistRow> = {
  id: 'rating',
  columns: [valuationCountColumn, cardRatingColumn],
};

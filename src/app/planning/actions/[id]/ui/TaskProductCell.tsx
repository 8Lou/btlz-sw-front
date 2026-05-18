'use client';

import clsx from 'clsx';
import { ImageCell } from '@/components/table/TableBody';
import ImageXIcon from '@/icons/ImageXIcon';
import { formatCurrencyRubNullable } from '@/utils/format';
import { ABC_LABEL, type AbcCategory } from '../model/action-plan.types';

// Яркие цвета (как у точек категории) — RNP-палитра ABC слишком pastel.
const abcDotBg: Record<AbcCategory, string> = {
  retain: 'bg-blue-500',
  top_grow: 'bg-emerald-600',
  grow: 'bg-emerald-400',
  liquidate: 'bg-rose-500',
};

interface Props {
  productImageUrl: string | null;
  productTitle: string | null;
  nmId: number;
  vendorCode: string | null;
  abcCategory: AbcCategory;
  stocksUnits: number | null;
  stocksRub: number | null;
}

export const TaskProductCell = ({
  productImageUrl,
  productTitle,
  nmId,
  vendorCode,
  abcCategory,
  stocksUnits,
  stocksRub,
}: Props) => (
  <div className="flex items-start gap-3 p-3 h-full">
    <div className="w-9 h-12 shrink-0 [&_div]:!w-9 [&_div]:!h-12 [&_img]:!w-9 [&_img]:!h-12">
      {productImageUrl ? (
        <ImageCell imageUrl={productImageUrl} width={36} height={48} />
      ) : (
        <div className="flex h-12 w-9 items-center justify-center rounded border border-dashed border-gray-300 bg-gray-40 text-gray-500">
          <ImageXIcon />
        </div>
      )}
    </div>
    <div className="min-w-0 flex-1 flex flex-col gap-1">
      <div className="text-sm text-black truncate">{productTitle}</div>
      <div className="text-xs text-gray-700 truncate">
        {nmId > 0 ? nmId : '—'}
        {vendorCode ? ` / ${vendorCode}` : ''}
      </div>
      <div className="inline-flex items-center gap-1.5 text-[11px] text-gray-700">
        <span
          className={clsx('inline-block h-2 w-2 rounded-full shrink-0', abcDotBg[abcCategory])}
        />
        ABC: {ABC_LABEL[abcCategory]}
      </div>
      {(stocksUnits != null || stocksRub != null) && (
        <div className="text-[11px] text-gray-700">
          Остатки: {stocksUnits != null ? `${Math.round(stocksUnits)} шт` : '—'}
          {stocksRub != null && ` / ${formatCurrencyRubNullable(stocksRub, 0, 0) ?? '—'}`}
        </div>
      )}
    </div>
  </div>
);

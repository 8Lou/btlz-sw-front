'use client';

import { ImageCell } from '@/components/table/TableBody';
import { useJamProductSelector } from '@/app/jam/[id]/model/useJamProductSelector';
import { FilterPopoverContent, FilterPopoverTrigger } from '@/shared/ui/filter-popover';
import DownIcon from '@/icons/DownIcon';
import ImageXIcon from '@/icons/ImageXIcon';
import clsx from 'clsx';
import { useMemo } from 'react';

const ProductThumb = ({ imageUrl }: { imageUrl: string | null | undefined }) => {
  if (!imageUrl) {
    return (
      <div className="flex size-full h-full w-16.5 shrink-0 items-center justify-center bg-gray-100">
        <ImageXIcon color="var(--color-gray-500)" />
      </div>
    );
  }

  return (
    <div className="flex h-full w-16.5 shrink-0 items-stretch justify-center overflow-hidden bg-white">
      <ImageCell imageUrl={imageUrl} width={67} height={90} />
    </div>
  );
}

export const JamClusterColumnHeader = () => {
  const {
    filterProps,
    onFilterApply,
    onFilterReset,
    productPreview,
    filterOpen,
    onFilterOpenChange,
  } = useJamProductSelector();

  const line = useMemo(() => {
    if (!productPreview) return '—';

    return [productPreview.value, productPreview.vendorCode].filter(Boolean).join(' / ');
  }, [productPreview]);

  return (
    <div className="flex h-full w-full min-w-0 border-b border-b-gray-600">
      <div className="shrink-0 border-r border-r-gray-200">
        <ProductThumb imageUrl={productPreview?.imageUrl} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <FilterPopoverTrigger
          placement="bottomLeft"
          shiftX={-35}
          shiftY={4}
          open={filterOpen}
          onOpenChange={onFilterOpenChange}
          className="flex-1"
          trigger={
            <button
              type="button"
              className={clsx(
                'flex h-full w-full min-w-0 cursor-pointer items-center gap-2 overflow-hidden bg-white px-4 text-left',
                'outline-none focus-visible:ring-2 focus-visible:ring-primary-500/40 focus-visible:ring-offset-0',
              )}
            >
              <div className="flex w-0 min-w-0 flex-1 flex-col gap-1 overflow-hidden text-gray-800">
                <span className="block w-full truncate text-sm font-medium leading-tight">
                  {productPreview?.title ?? '—'}
                </span>
                <span className="block w-full truncate text-sm font-normal leading-tight text-gray-800">
                  {line}
                </span>
              </div>
              <DownIcon
                className={clsx('shrink-0 transition-transform', filterOpen && 'rotate-180')}
                width={14}
                height={14}
                color="var(--color-primary-500)"
              />
            </button>
          }
          content={(ctx) => (
            <FilterPopoverContent
              {...filterProps}
              onApply={() => onFilterApply(ctx)}
              onReset={() => onFilterReset(ctx)}
            />
          )}
        />
        <div
          className={clsx(
            'flex h-7.5 w-full shrink-0 items-center justify-center',
            'bg-gray-100 px-4 text-center text-sm font-normal leading-tight text-gray-900',
            'shadow-[0px_3px_5px_0px_rgba(0,0,0,0.1)]',
          )}
        >
          Кластер / Поисковый запрос
        </div>
      </div>
    </div>
  );
}

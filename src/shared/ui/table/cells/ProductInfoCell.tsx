'use client';

import { ImageCell } from '@/components/table/TableBody';
import ImageXIcon from '@/icons/ImageXIcon';
import React from 'react';
import clsx from 'clsx';

interface Props {
  photoUrl?: string | null;
  title?: string | null;
  nmId?: string | number | null;
  vendorCode?: string | number | null;
  className?: string;
}

export const ProductInfoCell = ({ photoUrl, title, nmId, vendorCode, className }: Props) => {
  const textFormatClasses = clsx('max-w-full overflow-hidden text-ellipsis whitespace-nowrap');

  return (
    <div
      className={clsx(
        'relative box-border flex h-full min-h-full w-full cursor-default items-center justify-between gap-2 overflow-hidden bg-gray-100 p-2',
        className,
      )}
    >
      <div className={clsx('mr-2.5 h-8 w-8 shrink-0 [&_img]:h-8 [&_img]:w-8')}>
        {photoUrl ? (
          <ImageCell imageUrl={photoUrl} width={32} height={32} />
        ) : (
          <div
            className={clsx(
              'flex h-full items-center justify-center rounded border border-dashed border-[#ddd] bg-gray-40 text-center text-xs text-[#999]',
            )}
          >
            <ImageXIcon />
          </div>
        )}
      </div>
      <div className={clsx('min-w-0 flex-1 overflow-hidden')}>
        <div className={clsx(textFormatClasses, 'text-sm text-black')}>{title}</div>
        <div className={clsx(textFormatClasses, 'text-xs text-gray-700')}>
          {nmId} / {vendorCode}
        </div>
      </div>
    </div>
  );
}

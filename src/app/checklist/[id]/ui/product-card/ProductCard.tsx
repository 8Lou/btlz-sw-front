'use client';

import React, { useState } from 'react';
import CopyIcon from '@/icons/CopyIcon';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import clsx from 'clsx';

const COPIED_RESET_MS = 1500;

export interface Props {
  title: string;
  nmId: string | number;
  vendorCode: string;
}

const ProductCard = ({ title, nmId, vendorCode }: Props) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const text = `${title}\n${nmId} / ${vendorCode}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), COPIED_RESET_MS);
    } catch {
      console.error('Failed to copy to clipboard');
    }
  };

  return (
    <div className="flex items-center justify-between w-57.25 h-11.5 bg-primary-light rounded-lg px-6 py-2">
      <div className="flex flex-col justify-center min-w-0 flex-1 mr-2">
        <div className="text-sm font-semibold text-gray-900 leading-[1.3] truncate">{title}</div>
        <div className="text-sm text-gray-800 leading-[1.3] truncate">
          {nmId} / {vendorCode}
        </div>
      </div>
      <InfoTooltip text={copied ? 'Скопировано' : 'Копировать'} position="top">
        <button
          type="button"
          onClick={handleCopy}
          className="shrink-0 cursor-pointer bg-transparent border-0 p-0 flex items-center"
          aria-label={copied ? 'Скопировано' : 'Копировать'}
        >
          <CopyIcon
            className={clsx(
              'transition-colors duration-200',
              copied ? 'fill-success' : 'fill-primary-500',
            )}
            width={14}
            height={14}
          />
        </button>
      </InfoTooltip>
    </div>
  );
};

export default ProductCard;

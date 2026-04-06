'use client';

import React, { useState } from 'react';
import CopyIcon from '@/icons/CopyIcon';
import DownIcon from '@/icons/DownIcon';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import clsx from 'clsx';

const COPIED_RESET_MS = 1500;

export interface Props {
  title: string;
  nmId: string | number;
  vendorCode: string;
  isOpen?: boolean;
}

const ProductCard = ({ title, nmId, vendorCode, isOpen = false }: Props) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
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
    <div className="flex items-center justify-between gap-4  w-60.5 h-11.5 bg-primary-light rounded-lg px-4 py-2 cursor-pointer border border-brand-violet-100">
      <div className="flex items-center shrink-0">
        <InfoTooltip text={copied ? 'Скопировано' : 'Копировать'} position="top">
          <button
            type="button"
            onClick={handleCopy}
            className="cursor-pointer bg-transparent border-0 p-0 flex items-center"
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
      <div className="flex flex-col justify-center min-w-0 flex-1 mr-2">
        <div className="text-sm font-semibold text-gray-900 leading-[1.3] truncate">{title}</div>
        <div className="text-sm text-gray-800 leading-[1.3] truncate">
          {nmId} / {vendorCode}
        </div>
      </div>
      <div className="flex items-center shrink-0">
        <DownIcon
          className={clsx('transition-transform duration-200', isOpen && 'rotate-180')}
          width={14}
          height={14}
        />
      </div>
    </div>
  );
};

export default ProductCard;

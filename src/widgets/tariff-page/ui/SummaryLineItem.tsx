'use client';

import clsx from 'clsx';
import type { ReactNode } from 'react';

interface Props {
  label: ReactNode;
  amount: string;
  struckAmount?: string;
  amountClassName?: string;
}

export const SummaryLineItem = ({ label, amount, struckAmount, amountClassName }: Props) => (
  <div className="flex items-start justify-between gap-4 text-sm">
    <span className="text-gray-700">{label}</span>
    <span className="shrink-0 text-right tabular-nums">
      {struckAmount ? (
        <span className="mr-2 text-gray-400 line-through">{struckAmount}</span>
      ) : null}
      <span className={clsx('font-medium text-gray-900', amountClassName)}>{amount}</span>
    </span>
  </div>
);

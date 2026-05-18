'use client';

import type { ReactNode } from 'react';

interface Props {
  label: ReactNode;
  amount: string;
  struckAmount?: string;
}

export const SummaryLineItem = ({ label, amount, struckAmount }: Props) => (
  <div className="flex items-start justify-between gap-4 text-sm">
    <span className="text-gray-700">{label}</span>
    <span className="shrink-0 text-right tabular-nums">
      {struckAmount ? (
        <span className="mr-2 text-gray-400 line-through">{struckAmount}</span>
      ) : null}
      <span className="font-medium text-gray-900">{amount}</span>
    </span>
  </div>
);

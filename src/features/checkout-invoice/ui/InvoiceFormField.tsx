'use client';

import type { ReactNode } from 'react';

import { INVOICE_FIELD_LABEL_CLASS } from '../model/invoiceModalUi';

interface Props {
  label: string;
  children: ReactNode;
}

export const InvoiceFormField = ({ label, children }: Props) => (
  <label className="block space-y-1.5">
    <span className={INVOICE_FIELD_LABEL_CLASS}>{label}</span>
    {children}
  </label>
);

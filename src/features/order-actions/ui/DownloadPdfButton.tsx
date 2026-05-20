'use client';

import { getOrderPdfUrl } from '@/entities/billing-order';
import type { BillingOrderStatus } from '@/entities/billing-order';

interface DownloadPdfButtonProps {
  orderId: string;
  status: BillingOrderStatus;
}

export const DownloadPdfButton = ({ orderId, status }: DownloadPdfButtonProps) => {
  if (status !== 'paid') {
    return null;
  }

  const handleOpenPdf = () => {
    window.open(getOrderPdfUrl(orderId), '_blank', 'noopener,noreferrer');
  };

  return (
    <button
      type="button"
      onClick={handleOpenPdf}
      className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-primary-700 shadow-sm hover:bg-gray-50"
    >
      PDF
    </button>
  );
};

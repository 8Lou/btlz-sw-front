'use client';

import { getDocumentPdfUrl } from '@/entities/billing-document';

interface DownloadDocumentPdfButtonProps {
  documentId: string;
}

export const DownloadDocumentPdfButton = ({ documentId }: DownloadDocumentPdfButtonProps) => {
  const handleOpenPdf = () => {
    window.open(getDocumentPdfUrl(documentId), '_blank', 'noopener,noreferrer');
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

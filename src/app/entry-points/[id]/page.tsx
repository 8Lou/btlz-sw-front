'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import { parseRouteParam } from '@/utils/webUtils';
import EntryPointsTable from './ui/EntryPointsTable';
import UploadFileModal from './ui/UploadFileModal';
import { UPLOADED_REPORTS_MOCK } from './mocks';
import type { UploadedReport } from './model/entryPointsTypes';

const EntryPointsPage = () => {
  const params = useParams();
  const workspaceId = parseRouteParam(params?.id);

  const [reports, setReports] = useState<UploadedReport[]>(UPLOADED_REPORTS_MOCK);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  if (!workspaceId) return null;

  const handleUpload = (name: string) =>
    setReports((prev) => [...prev, { id: `r-${Date.now()}`, label: name }]);

  const handleRemoveReport = (id: string) =>
    setReports((prev) => prev.filter((report) => report.id !== id));

  const handleOpenUpload = () => setIsUploadOpen(true);
  const handleCloseUpload = () => setIsUploadOpen(false);

  return (
    <LayoutTablePage>
      <LayoutTablePage.Header>Точки входа</LayoutTablePage.Header>

      <EntryPointsTable
        workspaceId={workspaceId}
        reports={reports}
        onRemoveReport={handleRemoveReport}
        onOpenUpload={handleOpenUpload}
      />

      <UploadFileModal isOpen={isUploadOpen} onClose={handleCloseUpload} onUpload={handleUpload} />
    </LayoutTablePage>
  );
};

export default EntryPointsPage;

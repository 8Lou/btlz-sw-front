'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { LucideUpload } from '@/icons';
import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import { parseRouteParam } from '@/utils/webUtils';
import EntryPointsTable from './ui/EntryPointsTable';
import ReportsDropdown from './ui/ReportsDropdown';
import UploadFileModal from './ui/UploadFileModal';
import { UPLOADED_REPORTS_MOCK } from './mocks';
import type { UploadedReport } from './model/entryPointsTypes';
import styles from './page.module.scss';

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

      <div className={styles.toolbar}>
        <ReportsDropdown reports={reports} onRemove={handleRemoveReport} />

        <button type="button" onClick={handleOpenUpload} className={styles.uploadButton}>
          <LucideUpload size={18} />
          <span>Загрузить файл</span>
        </button>
      </div>

      <EntryPointsTable workspaceId={workspaceId} />

      <UploadFileModal isOpen={isUploadOpen} onClose={handleCloseUpload} onUpload={handleUpload} />
    </LayoutTablePage>
  );
};

export default EntryPointsPage;

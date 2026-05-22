import type { UploadedReport } from '../model/entryPointsTypes';
import ReportsDropdown from './ReportsDropdown';
import UploadFileIcon from './UploadFileIcon';
import styles from './EntryPointsTable.module.scss';

interface Props {
  reports: UploadedReport[];
  onRemoveReport: (id: string) => void;
  onOpenUpload: () => void;
}

const SourceBlockHeader = ({ reports, onRemoveReport, onOpenUpload }: Props) => (
  <div className={styles.blockTopBar}>
    <div className={styles.blockTopBarControls}>
      <ReportsDropdown reports={reports} onRemove={onRemoveReport} />

      <button type="button" onClick={onOpenUpload} className={styles.uploadButton}>
        <UploadFileIcon className="mr-1" />
        <span>Загрузить файл</span>
      </button>
    </div>
  </div>
);

export default SourceBlockHeader;

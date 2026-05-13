'use client';

import { useRef, useState } from 'react';
import { ChevronDownIcon, TrashIcon } from '@/icons';
import useClickOutside from '@/hooks/useClickOutside';
import type { UploadedReport } from '../model/entryPointsTypes';
import styles from '../page.module.scss';

interface Props {
  reports: UploadedReport[];
  onRemove: (id: string) => void;
}

const ReportsDropdown = ({ reports, onRemove }: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useClickOutside(wrapperRef, () => setIsOpen(false));

  const handleToggle = () => setIsOpen((prev) => !prev);

  return (
    <div className={styles.dataDropdownWrapper} ref={wrapperRef}>
      <button type="button" onClick={handleToggle} className={styles.dataTrigger}>
        <span>Данные</span>
        <span
          className={`${styles.dataTriggerChevron} ${isOpen ? styles.dataTriggerChevronOpen : ''}`}
        >
          <ChevronDownIcon width={14} height={14} color="currentColor" />
        </span>
      </button>
      {isOpen && (
        <div className={styles.dataMenu}>
          <div className={styles.dataMenuHeader}>
            <span>Загруженные отчёты</span>
            <span className={styles.dataMenuHeaderActionPlaceholder}>—</span>
          </div>
          {reports.length === 0 && (
            <div className={styles.dataMenuEmpty}>Нет загруженных отчётов</div>
          )}
          <div className={styles.dataMenuList}>
            {reports.map((report) => {
              const handleRemove = () => onRemove(report.id);

              return (
                <div key={report.id} className={styles.dataReportRow}>
                  <div className={styles.dataReportLabel}>{report.label}</div>
                  <button
                    type="button"
                    onClick={handleRemove}
                    aria-label="Удалить"
                    className={styles.dataReportRemove}
                  >
                    <TrashIcon width={14} height={14} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsDropdown;

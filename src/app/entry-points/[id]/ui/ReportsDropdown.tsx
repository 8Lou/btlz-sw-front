'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDownIcon, TrashIcon } from '@/icons';
import type { UploadedReport } from '../model/entryPointsTypes';
import styles from './EntryPointsTable.module.scss';

interface Props {
  reports: UploadedReport[];
  onRemove: (id: string) => void;
}

interface MenuPosition {
  top: number;
  left: number;
}

const ReportsDropdown = ({ reports, onRemove }: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [menuPosition, setMenuPosition] = useState<MenuPosition>({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const handleToggle = () => setIsOpen((prev) => !prev);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    const updatePosition = () => {
      if (!triggerRef.current) return;

      const rect = triggerRef.current.getBoundingClientRect();

      setMenuPosition({
        top: rect.bottom + 4,
        left: rect.left,
      });
    };

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      const isOutsideTrigger = triggerRef.current && !triggerRef.current.contains(target);
      const isOutsideMenu = menuRef.current && !menuRef.current.contains(target);

      if (isOutsideTrigger && isOutsideMenu) {
        setIsOpen(false);
      }
    };

    if (!isOpen) return undefined;

    updatePosition();
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isOpen]);

  const menu =
    isOpen && isMounted ? (
      <div
        ref={menuRef}
        className={styles.dataMenu}
        style={{
          position: 'fixed',
          top: menuPosition.top,
          left: menuPosition.left,
        }}
      >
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
    ) : null;

  return (
    <div className={styles.dataDropdownWrapper}>
      <button
        ref={triggerRef}
        type="button"
        onClick={handleToggle}
        className={styles.dataTrigger}
      >
        <span>Данные</span>
        <span
          className={`${styles.dataTriggerChevron} ${isOpen ? styles.dataTriggerChevronOpen : ''}`}
        >
          <ChevronDownIcon width={14} height={14} color="currentColor" />
        </span>
      </button>

      {typeof document !== 'undefined' && menu && createPortal(menu, document.body)}
    </div>
  );
};

export default ReportsDropdown;

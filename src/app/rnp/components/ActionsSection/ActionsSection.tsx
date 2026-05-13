'use client';

import React, { useState } from 'react';
import { format } from 'date-fns';
import styles from './ActionsSection.module.scss';
import { updateRnpActionLog } from '@/api/wb-rnp.api';
import { useRnpFiltersStore } from '@/app/rnp/model/rnpFiltersStore';

interface ApiActionLogItem {
  date: string | Date;
  actionLog: string[];
}

interface ActionsSectionProps {
  actionLog?: ApiActionLogItem[];
  nmId?: number;
}

const toDateStr = (d: string | Date) => (typeof d === 'string' ? d : format(d, 'yyyy-MM-dd'));

const ActionsSection: React.FC<ActionsSectionProps> = ({ actionLog, nmId }) => {
  const columns = actionLog && actionLog.length > 0 ? actionLog : [];
  const workspaceId = useRnpFiltersStore((s) => s.workspaceId);
  const [texts, setTexts] = useState<Record<number, string>>({});

  const getValue = (colIndex: number, item: ApiActionLogItem) =>
    texts[colIndex] !== undefined ? texts[colIndex] : item.actionLog.join('\n');

  const handleBlur = (colIndex: number, item: ApiActionLogItem) => {
    const text = texts[colIndex];

    if (text === undefined || !workspaceId || !nmId) return;

    const actionLogLines = text.split('\n').filter((l) => l.trim());

    // TODO: на бэкенде отсутствует endpoint POST /wb-rnp/action-log; после реализации убрать silent-fail и добавить явную обработку ошибки/статус сохранения.
    updateRnpActionLog({
      workspaceId,
      nmId,
      date: toDateStr(item.date),
      actionLog: actionLogLines,
    }).catch(() => {});
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>Действия</div>
      <div className={styles.content}>
        <div className={styles.columns}>
          {columns.map((item, colIndex) => (
            <div key={colIndex} className={`${styles.column} ${styles.columnBorderRight}`}>
              <textarea
                className={styles.columnTextarea}
                placeholder="Добавить..."
                value={getValue(colIndex, item)}
                onChange={(e) => setTexts((prev) => ({ ...prev, [colIndex]: e.target.value }))}
                onBlur={() => handleBlur(colIndex, item)}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export { ActionsSection };

// TODO(feat.rnp.action-log, MR !386): legacy read-only версия ActionsSection.
// Удалить вместе с .module.scss, экспортом в components/index.ts и тернарником
// в ProductMetricsTable после 100% раскатки флага FEAT_RNP_ACTION_LOG.
import styles from './ActionsSectionLegacy.module.scss';

interface ApiActionLogItem {
  date: string | Date;
  actionLog: string[];
}

interface ActionsSectionLegacyProps {
  actionLog?: ApiActionLogItem[];
}

export const ActionsSectionLegacy = ({ actionLog }: ActionsSectionLegacyProps) => {
  const columns = actionLog && actionLog.length > 0 ? actionLog : [];

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        Действия
        <span className={styles.actionAdd}>Записать действия</span>
      </div>
      <div className={styles.content}>
        <div className={styles.columns}>
          {columns.map((item, index) => (
            <div key={index} className={`${styles.column} ${styles.columnBorderRight}`}>
              {item.actionLog.map((action, actionIndex) => (
                <div key={actionIndex}>• {action}</div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

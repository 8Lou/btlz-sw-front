import React from 'react';
import { Column } from '@/components/baseTable/types';
import styles from './baseTable.styles.module.scss';

export type Group = {
  title: string | null;
  columns: Column[];
  groupColor?: string;
};

const HeaderGroups = ({
  groups,
  groupsGap,
  width,
}: {
  groups: Group[];
  groupsGap: number;
  width: number;
}) => {
  // todo стили, убрать в HeaderTable
  return (
    <div className={styles.groupsWp} style={{ left: -groupsGap, width: width }}>
      {groups.map((group, idx) => {
        const width = group.columns.reduce((acc, c) => acc + c.width, 0);
        return (
          <div
            key={idx}
            className={`${styles.group} ${group.title ? styles.active : ''}`}
            style={{
              width,
              backgroundColor: group.title ? group.columns[0].headCellBg : 'transparent',
            }}
            title={group.columns[0]?.tooltipText}
          >
            {group.title}
          </div>
        );
      })}
    </div>
  );
};

export default HeaderGroups;
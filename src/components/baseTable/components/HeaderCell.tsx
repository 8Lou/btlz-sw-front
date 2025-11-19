import React from 'react';
import { Column } from '@/components/baseTable/types';
import styles from './baseTable.styles.module.scss';
import SortIcon from '../../../../public/images/icons/SortIcon';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';

const HeaderCell = ({
  col,
  sortFn,
  curSortValue,
  curSort,
}: {
  col: Column;
  sortFn: (val: string) => void;
  curSortValue: string;
  curSort: boolean;
}) => {
  const isNormalColumn = !col.isDelim;

  const isActive = col.id === curSortValue || (col.title === 'Товар' && curSortValue === 'product');

  return (
    <div
      id={isNormalColumn ? '' : col.id}
      className={`${styles.headerCell} ${col.groupId ? styles.isGroup : ''} ${!isNormalColumn ? styles.delimCol : ''}`}
      style={{
        width: col.headerCellWidth === 0 || col.headerCellWidth ? col.headerCellWidth : col.width,
        backgroundColor: col.headCellBg,
        padding: col.headerCellWidth === 0 ? 0 : col.width < 121 ? '9px 8px' : '9px 16px',
      }}
    >
      {isNormalColumn ? (
        <div className={styles.inner}>
          <div className={styles.left}>
            <div className={styles.title}>{col.customHeader || col.title} </div>
            {col.tooltipText ? (
              <InfoTooltip text="Доп. информация" position="top">
                <span className="infoItem">ⓘ</span>
              </InfoTooltip>
            ) : null}
          </div>
          <div className={styles.right}>
            <div onClick={() => sortFn(col.fieldForSort || col.id)}>
              <SortIcon
                width={15}
                height={15}
                color={isActive && !curSort ? '#252F4A' : '#78829D'}
                colorBottom={isActive && curSort ? '#252F4A' : '#78829D'}
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default HeaderCell;

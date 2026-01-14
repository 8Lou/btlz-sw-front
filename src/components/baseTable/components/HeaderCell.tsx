import React from 'react';
import { Column, Row } from '@/components/baseTable/types';
import styles from './baseTable.styles.module.scss';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import FilterIcon from '@/public/images/icons/FilterIcon';
import QuestionIcon from '@/public/images/icons/QuestionIcon';

const HeaderCell = <TRow extends Row>({
  col,
  sortFn,
  curSortValue,
  curSort,
}: {
  col: Column<TRow>;
  sortFn: (val: string) => void;
  curSortValue: string;
  curSort: boolean;
}) => {
  const isNormalColumn = !col.isDelim;

  const sortField = col.fieldForSort || col.id;
  const isActive = sortField === curSortValue || (col.title === 'Товар' && curSortValue === 'product');
  const productColumn = col.title === 'Товар'
  return (
    <div
      id={isNormalColumn ? '' : col.id}
      className={`${styles.headerCell} ${col.groupId ? styles.isGroup : ''} ${!isNormalColumn ? styles.delimCol : ''}`}
      style={{
        width: col.headerCellWidth === 0 || col.headerCellWidth ? col.headerCellWidth : col.width,
        backgroundColor: col.headCellBg,
        padding: col.headerCellWidth === 0 ? 0 : col.width < 120 ? '9px 8px' : '9px 16px',
      }}
    >
      {isNormalColumn ? (
        <div className={styles.inner}>
          <div className={styles.left}>
            <div className={styles.title}>{col.customHeader || col.title} </div>
            {!productColumn &&
              <InfoTooltip text={col.tooltipText || 'Доп. информация'} position="top">
                <QuestionIcon color="#CCCED2" className="cursorPointer" />
              </InfoTooltip>
            }
          </div>
          <div className={styles.right}>
            <div onClick={() => sortFn(col.fieldForSort || col.id)}>
              <FilterIcon
                width={15}
                height={15}
                className={isActive && curSort ? styles.filterIconRotated : ''}
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default HeaderCell;

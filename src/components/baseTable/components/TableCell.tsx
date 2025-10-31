'use client';
import React, { useRef } from 'react';
import { Column, Row } from '@/components/baseTable/types';
import styles from './baseTable.styles.module.scss';
import useClickOutside from '@/hooks/useClickOutside';
import AcceptIcon from '../../../../public/images/icons/AcceptIcon';
import CrossIcon from '../../../../public/images/icons/CrossIcon';
import { patchUnitInput } from '@/api/api';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';

type PropsTypes = {
  col: Column;
  row: Row;
  revalidate?: () => void;
};

const nonEditableColls = ['item', 'tags'];

const TableCell = ({ col, row, revalidate }: PropsTypes) => {
  const isNormalColumn = !col.isDelim;
  const [isEditing, setEditing] = React.useState(false);
  const isEditable = !col.cellBg && !nonEditableColls.includes(col.id);
  const [inputValue, setInputValue] = React.useState(row[col.id]);
  const { showToast } = useToast();

  const wrapperRef = useRef<HTMLDivElement>(null);

  useClickOutside(wrapperRef, () => {
    setInputValue('');
    setEditing(false);
  });

  const cellClick = (e: React.SyntheticEvent) => {
    if (!isEditable) {
      return;
    }
    e.stopPropagation();
    setInputValue(row[col.id]);
    setEditing(!isEditing);
  };

  const onSave = async (e: React.SyntheticEvent) => {
    e.stopPropagation();
    if (row.workspaceId) {
      try {
        const res = await patchUnitInput({
          sid: String(row.sid),
          workspaceId: Number(row.workspaceId),
          date: String(row.date),
          nmId: String(row.nmId),
          field: col.id,
          value: inputValue || '',
        });
        if ((res as unknown as { success: boolean }).success) {
          showToast(`Поле "${col.title} успешно обновлено"`, ToastType.Access);
          setEditing(false);
          if (revalidate) {
            revalidate();
          }
        }
      } catch (e) {
        if (e instanceof Error) {
          showToast(`Error: ${e.message}`, ToastType.Error);
        } else {
          showToast('An unexpected error occurred', ToastType.Error);
        }
      }
    }
  };

  return (
    <div
      ref={wrapperRef}
      onDoubleClick={cellClick}
      className={`${styles.tableCell} ${!isNormalColumn ? styles.delimCol : ''} ${isEditable ? styles.editable : ''}`}
      style={{
        width: col.width,
        backgroundColor: col.cellBg,
      }}
    >
      {isEditing && (
        <div className={styles.editCell}>
          <input
            onChange={(e) => setInputValue(e.target.value)}
            value={inputValue || ''}
            onClick={(e) => e.stopPropagation()}
            type="text"
          />
          <div className={styles.inputButtons}>
            <div onClick={onSave} style={{ marginRight: 4 }}>
              <AcceptIcon />
            </div>
            <div onClick={() => setInputValue('')}>
              <CrossIcon />
            </div>
          </div>
        </div>
      )}
      {col.customRender && !col.isDelim ? col.customRender(row) : !col.isDelim ? row[col.id] : ''}
    </div>
  );
};

export default TableCell;

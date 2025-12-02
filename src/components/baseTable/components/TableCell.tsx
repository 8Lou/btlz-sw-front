'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Column, Row } from '@/components/baseTable/types';
import styles from './baseTable.styles.module.scss';
import useClickOutside from '@/hooks/useClickOutside';
import AcceptIcon from '../../../../public/images/icons/AcceptIcon';
import CrossIcon from '../../../../public/images/icons/CrossIcon';
import { patchUnitInput } from '@/api/api';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import clsx from 'clsx';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { formatingColors } from '@/app/unit/components/columns';
import { formatCellValueForCopy } from '@/utils/format';

type PropsTypes = {
  col: Column;
  row: Row;
  revalidate?: () => void;
  rowIndex: number;
  onSelectCell: (rowIndex: number, col: Column) => void;
  selectedCell: string;
};

const nonEditableColls = ['item', 'tags'];

const TableCell = ({ col, row, revalidate, rowIndex, onSelectCell, selectedCell }: PropsTypes) => {
  const isNormalColumn = !col.isDelim;
  const [isEditing, setEditing] = React.useState(false);
  const isEditable = !col.cellBg && !nonEditableColls.includes(col.id) && !col.customRender;
  const cellValue = col.customRenderValue
    ? col.customRenderValue(row)
    : col.customRender && typeof col.customRender(row) === 'string'
      ? (col.customRender(row) as string).replace('%', '').replace(' ₽', '')
      : (row[col.id] as string);
  const [inputValue, setInputValue] = React.useState(`${cellValue}`);
  const { showToast } = useToast();
  const isCellActive = selectedCell === `${rowIndex}-${col.id}` && isNormalColumn;
  const [showCopyMessage, setShowCopyMessage] = useState(false);
  const { workspace } = useWorkspace();
  const formattingColor =
    !col.bgFormatingField || (!row[col.bgFormatingField] && row[col.bgFormatingField] !== 0)
      ? null
      : formatingColors[Math.floor((row[col.bgFormatingField] as number) * 10)];
  const calcColor = !col.isCalcColor ? null : col.isCalcColor(row);
  const cellBackground = calcColor || formattingColor || col.cellBg;
  const textColor = col.textColor ? col.textColor(row) : null;

  const wrapperRef = useRef<HTMLDivElement>(null);

  useClickOutside(wrapperRef, () => {
    setInputValue('');
    setEditing(false);
  });

  const cellClick = (e: React.SyntheticEvent) => {
    if (!isEditable || isEditing) {
      return;
    }
    e.stopPropagation();
    setInputValue(cellValue as string);
    setEditing(!isEditing);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isCellActive) {
      return;
    }
    if ((e.ctrlKey || e.metaKey) && (e.key === 'c' || e.key === 'с')) {
      e.preventDefault();

      const rawValue = (row as unknown as Record<string, unknown>)[col.id];
      const valueToCopy = formatCellValueForCopy(rawValue);

      navigator.clipboard
        .writeText(valueToCopy)
        .then(() => {
          setShowCopyMessage(true);
        })
        .catch((err) => {
          console.error('Ошибка при копировании:', err);
        });
    }
  };

  useEffect(() => {
    if (showCopyMessage) {
      const timer = setTimeout(() => {
        setShowCopyMessage(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [showCopyMessage]);

  const onSave = async (e: React.SyntheticEvent) => {
    e.stopPropagation();
    if (row.workspaceId || workspace?.id) {
      try {
        const res = await patchUnitInput({
          sid: String(row.sid),
          workspaceId: Number(row.workspaceId || workspace?.id),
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

  const onCancel = () => {
    setInputValue('');
    setEditing(false);
  };

  const onClickHandler = () => {
    onSelectCell(rowIndex, col);
    wrapperRef.current?.focus();
  };

  return (
    <div
      ref={wrapperRef}
      onDoubleClick={cellClick}
      onKeyDown={handleKeyDown}
      onClick={onClickHandler}
      tabIndex={0}
      className={clsx(
        styles.tableCell,
        !isNormalColumn && styles.delimCol,
        isEditable && styles.editable,
        isCellActive && styles.active,
      )}
      style={{
        width: col.width,
        backgroundColor: cellBackground,
        color: textColor || undefined,
      }}
    >
      {isEditing && (
        <div className={styles.editCell}>
          <input
            onChange={(e) => setInputValue(e.target.value)}
            value={inputValue || ''}
            onClick={(e) => e.stopPropagation()}
            type="text"
            autoFocus={true}
          />
          <div className={styles.inputButtons}>
            <div onClick={onSave}>
              <AcceptIcon />
            </div>
            <div onClick={onCancel}>
              <CrossIcon />
            </div>
          </div>
        </div>
      )}
      {col.customRender && !col.isDelim ? col.customRender(row) : !col.isDelim ? row[col.id] : ''}
    </div>
  );
};

export default React.memo(TableCell);

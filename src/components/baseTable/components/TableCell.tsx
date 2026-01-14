'use client';
import React, { JSX, useEffect, useRef, useState } from 'react';
import { Column, ColumnName, Row } from '@/components/baseTable/types';
import styles from './baseTable.styles.module.scss';
import useClickOutside from '@/hooks/useClickOutside';
import AcceptIcon from '../../../../public/images/icons/AcceptIcon';
import CrossIcon from '../../../../public/images/icons/CrossIcon';
import { patchUnitInput, patchSearchPercent } from '@/api/api';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import clsx from 'clsx';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { formatingColors } from '@/app/unit/components/columns';
import { formatCellValueForCopy } from '@/utils/format';

type PropsTypes<TRow extends Row> = {
  col: Column<TRow>;
  row: TRow;
  revalidate?: () => void;
  rowIndex: number;
  onSelectCell: (rowIndex: number, col: Column<TRow>) => void;
  selectedCell: string;
  onOptimisticUpdate?: (rowIndex: number, field: string, value: string | number) => void;
};

const nonEditableColls = ['item', 'tags', 'clickToCart', 'cartToOrder', 'clickToOrder'];

const TableCell = <TRow extends Row>({
  col,
  row,
  revalidate,
  rowIndex,
  onSelectCell,
  selectedCell,
  onOptimisticUpdate,
}: PropsTypes<TRow>) => {
  const isNormalColumn = !col.isDelim;
  const [isEditing, setEditing] = React.useState(false);
  const customRenderResult = col.customRender ? col.customRender(row, { index: rowIndex }) : null;
  const isCustomRenderString = col.customRender && typeof customRenderResult === 'string';
  const isPercentageField = isCustomRenderString && (customRenderResult as string).includes('%');
  const isEditable =
    !col.cellBg &&
    !nonEditableColls.includes(col.id) &&
    (!col.customRender || isCustomRenderString);
  const cellValue = col.customRenderValue
    ? col.customRenderValue(row)
    : isCustomRenderString
      ? (customRenderResult as string).replace('%', '').replace('₽', '')
      : (row[col.id as ColumnName<TRow>] as string);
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
  const justOpenedRef = useRef(false);

  useClickOutside(wrapperRef, () => {
    if (justOpenedRef.current) {
      justOpenedRef.current = false;
      return;
    }

    if (isEditing) {
      setInputValue('');
      setEditing(false);
    }
  });

  const cellClick = (e: React.SyntheticEvent) => {
    if (!isEditable || isEditing) {
      return;
    }

    e.stopPropagation();
    let valueToEdit = cellValue as string;
    if (isPercentageField) {
      const rawValue = row[col.id as ColumnName<TRow>];
      const numValue = typeof rawValue === 'number' ? rawValue : Number(rawValue);
      if (!isNaN(numValue)) {
        valueToEdit = (numValue * 100).toString();
      }
    }
    setInputValue(valueToEdit);
    setEditing(true);
    justOpenedRef.current = true;
    setTimeout(() => {
      justOpenedRef.current = false;
    }, 100);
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
    if ((row as { workspaceId?: number }).workspaceId || workspace?.id) {
      try {
        const workspaceId = Number((row as { workspaceId?: number }).workspaceId || workspace?.id);
        let valueToUpdate: string | number = inputValue || '';
        let valueToSend: string | number = inputValue || '';

        if (col.id === 'searchPercent') {
          const searchPercentValue = Number(inputValue);
          if (!isNaN(searchPercentValue)) {
            valueToSend = searchPercentValue / 100;
            valueToUpdate = valueToSend;
          }
        } else if (isPercentageField) {
          const numValue = Number(inputValue);
          if (!isNaN(numValue)) {
            valueToSend = numValue / 100;
            valueToUpdate = valueToSend;
          }
        }

        if (onOptimisticUpdate) {
          onOptimisticUpdate(rowIndex, col.id, valueToUpdate);
        }

        setEditing(false);
        showToast(`Поле "${col.title} успешно обновлено"`, ToastType.Access);

        try {
          if (col.id === 'searchPercent') {
            await patchSearchPercent({
              workspaceId,
              sid: String((row as { sid?: string }).sid),
              date: String((row as { date?: string }).date),
              nmId: String((row as { nmId?: string }).nmId),
              searchPercent: valueToSend as number,
            });
          } else {
            await patchUnitInput({
              sid: String((row as { sid?: string }).sid),
              workspaceId,
              date: String((row as { date?: string }).date),
              nmId: String((row as { nmId?: string }).nmId),
              field: col.id,
              value: valueToSend,
            });
          }
        } catch (apiError) {
          if (revalidate) {
            revalidate();
          }
          throw apiError;
        }
      } catch (e) {
        if (e instanceof Error) {
          showToast(`Error: ${e.message}`, ToastType.Error);
        } else {
          showToast('An unexpected error occurred', ToastType.Error);
        }
        if (revalidate) {
          revalidate();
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
      {col.customRender && !col.isDelim
        ? col.customRender(row, { index: rowIndex })
        : !col.isDelim
          ? (() => {
              const value = row[col.id as ColumnName<TRow>];
              if (value === null || value === undefined) return '';
              if (
                typeof value === 'string' ||
                typeof value === 'number' ||
                typeof value === 'boolean'
              )
                return value;
              if (Array.isArray(value) || typeof value === 'object') return JSON.stringify(value);
              return String(value);
            })()
          : ''}
    </div>
  );
};

export default React.memo(TableCell) as <TRow extends Row>(props: PropsTypes<TRow>) => JSX.Element;

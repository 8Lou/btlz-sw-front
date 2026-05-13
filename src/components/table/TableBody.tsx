import React, { useState } from 'react';
import Image from 'next/image';
import { getCellColor } from '@/components/table/utils/getCellColor';
import { TableBodyProps } from '@/components/table/types/types';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { ru } from 'date-fns/locale';
import { format } from 'date-fns';
import { LucideChevronDown, LucideChevronRight } from '@/icons';
import {
  formatAsPercentage,
  formatAsReadyPercentage,
  formatPercentageOneDecimal,
  formatPercentageTwoDecimals,
  formatPercentageZeroDecimals,
  isDecimalPercentageField,
  isPercentageOneDecimalField,
  isPercentageTwoDecimalField,
  isPercentageZeroDecimalField,
  isReadyPercentageField,
} from '@/components/table/shared/configs/percentageFields';
import { formatAsRubles, isRubleField } from '@/components/table/shared/configs/rubleFields';
import { dateLittleEndianFormat } from '@/components/table/shared/configs/dateLittleEndianFormat';
import { Row } from '../baseTable/types';
import { PRODUCT_IMAGE_URL_SUFFIX } from '@/shared/consts/productImage';

interface ImageCellProps {
  imageUrl: string;
  width?: number;
  height?: number;
}

export const ImageCell = ({ imageUrl, width = 40, height = 40 }: ImageCellProps) => {
  const [imageError] = useState(false);

  if (!imageUrl || imageUrl === '') {
    return <span className="text-gray-400">-</span>;
  }

  if (imageError) {
    return <span className="text-red-400 text-xs">Ошибка загрузки</span>;
  }

  return (
    <div
      className="flex shrink-0 items-center justify-center overflow-hidden rounded border border-gray-200"
      style={{ width, height }}
    >
      <Image
        src={imageUrl + PRODUCT_IMAGE_URL_SUFFIX}
        alt="Товар"
        className="size-full object-cover"
        width={width}
        height={height}
        unoptimized
      />
    </div>
  );
}

interface TagsCellProps {
  tags: string[];
}

const TagsCell = ({ tags }: TagsCellProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!tags || tags.length === 0) {
    return <span>-</span>;
  }

  const displayTags = isExpanded ? tags : tags.slice(0, 2);
  const hasMoreTags = tags.length > 2;

  return (
    <div className="flex flex-wrap gap-1 items-center">
      {displayTags.map((tag, index) => (
        <span
          key={index}
          className="inline-block px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full"
        >
          {tag}
        </span>
      ))}
      {hasMoreTags && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsExpanded(!isExpanded);
          }}
          className="flex items-center text-xs text-gray-500 hover:text-gray-700 ml-1"
        >
          {isExpanded ? (
            <>
              <LucideChevronDown size={12} className="mr-1" />
              Скрыть
            </>
          ) : (
            <>
              <LucideChevronRight size={12} className="mr-1" />+{tags.length - 2}
            </>
          )}
        </button>
      )}
    </div>
  );
}

export const TableBody = <TRow extends Row>({
  currentData,
  startIndex,
  editMode,
  selectedItems,
  handleSelectRow,
  isSelected,
  handleRowNumberMouseDown,
  handleRowNumberMouseEnter,
  handleRowNumberClick,
  isDragging,
  setIsDragging,
  setSelectionStart,
  setSelectionEnd,
  handleCellClick,
  visibleColumns,
  getColumnBackgroundColor,
  getConditionalCellColor,
  canEditCell,
  editingCell,
  editValue,
  openSelect,
  selectValue,
  handleSelectChange,
  getSelectOptions,
  isSelectColumn,
  isIsoDate,
  onCellDateChange,
  editableColumns,
  isBlockBoundary,
  selectedCell,
}: TableBodyProps<TRow>) => {
  const [datePickerCell, setDatePickerCell] = useState<{ row: number; col: number } | null>(null);

  return (
    <tbody className="border border-gray-200">
      {currentData.map((row, rowIdx) => (
        <tr
          key={rowIdx}
          className="group hover:bg-gray-50 border-b border-gray-200 cursor-pointer select-none bg-white transition-colors duration-150"
          onDoubleClick={(e) => handleRowNumberClick(rowIdx, e)}
        >
          {editMode && (
            <td className="w-[20px] px-3 py-2 bg-gray-50 group-hover:bg-gray-50 flex items-center gap-3 transition-colors duration-150 border-r border-gray-200">
              <input
                className="cursor-pointer"
                type="checkbox"
                checked={selectedItems.includes(row)}
                onChange={(e) => handleSelectRow(row, e.target.checked)}
              />
            </td>
          )}
          <td
            className={`w-[20px] px-3 py-2 whitespace-nowrap bg-gray-50 group-hover:bg-gray-50 cursor-pointer select-none transition-colors duration-150 border-r border-gray-200 sticky left-0 z-30 shadow-lg ${isSelected(rowIdx, -1) ? 'ring-blue-500 bg-blue-100 text-blue-700' : ''}`}
            onMouseDown={(e) => handleRowNumberMouseDown(rowIdx, e)}
            onMouseEnter={() => handleRowNumberMouseEnter(rowIdx)}
            onClick={(e) => handleRowNumberClick(rowIdx, e)}
          >
            <div className="flex items-center gap-2">
              <span className="w-5">{startIndex + rowIdx + 1}</span>
            </div>
          </td>
          {visibleColumns.map((col, colIdx) => {
            const isDateField = dateLittleEndianFormat?.includes(col);
            const isEditingDate =
              datePickerCell && datePickerCell.row === rowIdx && datePickerCell.col === colIdx;

            return (
              <td
                key={colIdx}
                onMouseDown={(e) => {
                  if (e.button === 0) {
                    e.preventDefault();
                    setIsDragging(true);
                    setSelectionStart({ row: rowIdx, col: colIdx });
                    setSelectionEnd({ row: rowIdx, col: colIdx });
                  }
                }}
                onMouseEnter={() => {
                  if (isDragging) {
                    setSelectionEnd({ row: rowIdx, col: colIdx });
                  }
                }}
                onClick={(e) => {
                  if (editMode && isDateField) {
                    setDatePickerCell({ row: rowIdx, col: colIdx });
                  } else {
                    handleCellClick(rowIdx, colIdx, e);
                  }
                }}
                className={`${col === 'tags' ? '' : col === 'basket' ? '' : 'truncate'} select-none ${col === 'basket' ? 'px-0 py-0' : 'px-2 py-1'} ${col === 'tags' ? 'whitespace-normal' : col === 'basket' ? 'whitespace-nowrap' : 'whitespace-nowrap'} text-xs text-center transition-colors duration-150 min-w-[40px] ${col === 'tags' ? 'max-w-[120px]' : col === 'basket' ? 'max-w-[60px]' : 'max-w-[80px]'} ${
                  isBlockBoundary && isBlockBoundary(col)
                    ? 'border-r-1 border-black'
                    : 'border-r border-gray-200'
                } ${
                  getConditionalCellColor
                    ? getConditionalCellColor(col, row)
                    : getColumnBackgroundColor(col)
                } ${
                  selectedCell?.row === rowIdx && selectedCell?.col === colIdx
                    ? 'outline-2 outline-blue-500 outline-offset-[-2px]'
                    : ''
                } ${
                  editingCell?.row === rowIdx &&
                  editingCell?.col === colIdx &&
                  !isSelected(rowIdx, colIdx)
                    ? getCellColor(visibleColumns[colIdx], row[visibleColumns[colIdx]])
                    : ''
                } ${
                  editMode &&
                  (getConditionalCellColor
                    ? canEditCell
                      ? canEditCell(col, row)
                      : editableColumns?.includes(col)
                    : editableColumns?.includes(col))
                    ? isSelectColumn(col)
                      ? 'cursor-pointer'
                      : 'cursor-text'
                    : 'cursor-pointer'
                } ${
                  col === '№'
                    ? 'sticky left-0 z-30 bg-white shadow-lg'
                    : col === 'basket'
                      ? 'sticky left-[43px] z-30 bg-white shadow-lg'
                      : col === 'nmId'
                        ? 'sticky left-[89px] z-30 bg-white shadow-lg '
                        : ''
                } ${
                  (
                    getConditionalCellColor
                      ? getConditionalCellColor(col, row)
                      : getColumnBackgroundColor(col)
                  )
                    ? ''
                    : 'group-hover:bg-gray-50'
                }`}
              >
                {editMode && isDateField && isEditingDate ? (
                  <DatePicker
                    selected={row[col] ? new Date(row[col] as string) : null}
                    onChange={(date) => {
                      setDatePickerCell(null);

                      if (onCellDateChange && date) {
                        onCellDateChange(rowIdx, col, (date as Date).toISOString().slice(0, 10));
                      }
                    }}
                    onBlur={() => setDatePickerCell(null)}
                    dateFormat="dd.MM.yyyy"
                    locale={ru}
                    className="border-0"
                    autoFocus
                    open
                    inline={false}
                  />
                ) : isDateField && row[col] ? (
                  format(new Date(row[col] as string), 'dd.MM.yyyy')
                ) : editMode &&
                  editingCell?.row === rowIdx &&
                  editingCell?.col === colIdx &&
                  !isSelectColumn(col) ? (
                  <div className="min-w-[40px] max-w-[80px] relative group">
                    <span className="relative inline-block">
                      {editValue || '-'}
                      <span
                        className="absolute -right-[2px] top-0 bottom-0 w-[2px] bg-blue-500"
                        style={{ animation: 'blink 1s step-end infinite' }}
                      />
                    </span>
                  </div>
                ) : openSelect?.row === rowIdx && openSelect?.col === colIdx ? (
                  <div className="relative">
                    <select
                      value={selectValue}
                      onChange={(e) => handleSelectChange(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      onMouseDown={(e) => e.stopPropagation()}
                      className="w-full p-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      autoFocus
                    >
                      <option value="">Выберите...</option>
                      {getSelectOptions(col).map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : isPercentageTwoDecimalField(col) ? (
                  formatPercentageTwoDecimals(
                    typeof row[col] === 'string' || typeof row[col] === 'number' ? row[col] : null,
                    isDecimalPercentageField(col),
                  )
                ) : isPercentageOneDecimalField(col) ? (
                  formatPercentageOneDecimal(
                    typeof row[col] === 'string' || typeof row[col] === 'number' ? row[col] : null,
                    isDecimalPercentageField(col),
                  )
                ) : isPercentageZeroDecimalField(col) ? (
                  formatPercentageZeroDecimals(
                    typeof row[col] === 'string' || typeof row[col] === 'number' ? row[col] : null,
                    isDecimalPercentageField(col),
                  )
                ) : isDecimalPercentageField(col) ? (
                  formatAsPercentage(
                    typeof row[col] === 'string' || typeof row[col] === 'number' ? row[col] : null,
                  )
                ) : isReadyPercentageField(col) ? (
                  formatAsReadyPercentage(
                    typeof row[col] === 'string' || typeof row[col] === 'number' ? row[col] : null,
                  )
                ) : isRubleField(col) ? (
                  formatAsRubles(
                    typeof row[col] === 'string' || typeof row[col] === 'number' ? row[col] : null,
                  )
                ) : typeof row[col] === 'number' ? (
                  Number(row[col]).toLocaleString('en-US', {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 2,
                  })
                ) : isIsoDate(row[col]) ? (
                  (row[col] as string).slice(0, 10)
                ) : col === 'tags' && Array.isArray(row[col]) ? (
                  <TagsCell tags={row[col] as string[]} />
                ) : col === 'basket' && typeof row[col] === 'string' && row[col] ? (
                  <ImageCell imageUrl={row[col] as string} width={40} height={40} />
                ) : (
                  (() => {
                    const value = row[col];

                    if (value === null || value === undefined) return '-';

                    if (
                      typeof value === 'string' ||
                      typeof value === 'number' ||
                      typeof value === 'boolean'
                    )
                      return value;

                    if (Array.isArray(value) || typeof value === 'object')
                      return JSON.stringify(value);

                    return String(value);
                  })()
                )}
              </td>
            );
          })}
        </tr>
      ))}
    </tbody>
  );
}

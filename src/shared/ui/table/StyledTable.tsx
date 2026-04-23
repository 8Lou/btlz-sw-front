import clsx from 'clsx';
import { ThHTMLAttributes, type Ref } from 'react';
import { DEFAULT_TABLE_ROW_HEIGHT_PX } from './config';

export type HeaderCellProps = {
  isGroup?: boolean;
  isSeparator?: boolean;
  width?: number;
} & ThHTMLAttributes<unknown>;

export const HeaderCell = ({
  children,
  isGroup = false,
  width,
  onClick,
  style,
  className,
  isSeparator,
  ...rest
}: HeaderCellProps) => {
  const mergedStyle = width !== undefined ? { ...style, width } : style;

  return (
    <th
      {...rest}
      className={clsx(
        'flex w-full h-full px-0',
        isSeparator && 'border-l border-r border-l-gray-600 border-r-gray-600 bg-white',
        !isSeparator && 'text-gray-900 text-[14px] font-medium',
        !isSeparator && 'border-l-gray-300',
        !isSeparator && 'bg-gray-200',
        !isSeparator && 'p-[8px_17px] overflow-hidden text-ellipsis',
        !isSeparator && 'cursor-pointer text-[12px] leading-[117%] h-[60px] flex items-center',
        !isSeparator && 'text-sm font-medium text-gray-700',
        isGroup && '[&_.inner]:mt-6',
        !isSeparator && !isGroup && 'shadow-[0px_4px_4px_rgba(0,0,0,0.06)]',
        className,
      )}
      style={mergedStyle}
      onClick={onClick}
    >
      {children}
    </th>
  );
};

export type TableCellProps = {
  isGroup?: boolean;
  editable?: boolean;
  isActive?: boolean;
  isSeparator?: boolean;
  isEditable?: boolean;
  width?: number;
  rowHeight?: number;
  rowIndex?: number;
  colIndex?: number;
  cellRef?: Ref<HTMLTableCellElement>;
} & ThHTMLAttributes<unknown>;

export const TableCell = ({
  children,
  editable = false,
  isActive = false,
  width,
  rowHeight,
  style,
  className,
  isSeparator,
  isEditable,
  rowIndex: _rowIndex,
  colIndex: _colIndex,
  cellRef,
  ...rest
}: TableCellProps) => {
  const appliedHeight =
    style?.height === undefined ? (rowHeight ?? DEFAULT_TABLE_ROW_HEIGHT_PX) : undefined;
  const mergedStyle =
    width !== undefined || appliedHeight !== undefined
      ? {
          ...style,
          ...(width !== undefined ? { width } : {}),
          ...(appliedHeight !== undefined ? { height: appliedHeight } : {}),
        }
      : style;

  return (
    <td
      ref={cellRef}
      {...rest}
      className={clsx(
        'flex-[0_0_auto]',
        'border-l-gray-300',
        'border-b-gray-200',
        isSeparator && 'border-l border-r border-l-gray-600 border-r-gray-600',
        !isSeparator && !isEditable && 'bg-gray-100',
        !isSeparator && isEditable && 'bg-white',
        !isSeparator && 'border-b',
        !isSeparator && 'px-2 text-[14px]',
        'items-center justify-center flex relative',
        className,
        editable && 'cursor-pointer',
        isActive &&
          'shadow-[inset_1px_0_0_0_var(--color-primary-500),inset_-2px_0_0_0_var(--color-primary-500),inset_0_1px_0_0_var(--color-primary-500),inset_0_-1px_0_0_var(--color-primary-500)]',
      )}
      style={mergedStyle}
    >
      {children}
    </td>
  );
};

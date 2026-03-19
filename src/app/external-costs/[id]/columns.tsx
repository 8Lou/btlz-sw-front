'use client';

import type { Cell, ColumnDef } from '@tanstack/react-table';
import React, { useCallback, useRef, useState } from 'react';
import clsx from 'clsx';
import { formatAsRubles } from '@/components/table/shared/configs/rubleFields';
import { formatDateRu, parseRubInput } from '@/utils/format';
import { API_URL, getAuthHeaders, handleResponse } from '@/api/api';
import Button from '@/shared/ui/button/Button';
import type { ExternalCostRow } from './types';
import ExternalCostsProductCell from './table/ui/ExternalCostsProductCell';
import { EditableCell } from '@/shared/ui/table/cells/editable';
import { createEditableCellStore } from '@/shared/ui/table/cells/editable/useCreateEditableCellStore';
import DatePicker from '@/shared/ui/date-picker';
import { ru } from 'date-fns/locale/ru';
import { createPortal } from 'react-dom';
import { TrashIcon } from '@/icons';
import Popover from '@/shared/ui/popover/PopoverWithTriggerRoot';
import type { PopoverRef } from '@/shared/ui/popover/types';
import useClickOutside from '@/hooks/useClickOutside';
import { CalendarIcon } from '@/icons/CalendarIcon';

const commonThClassName =
  '!bg-gray-70 !font-medium !font-sans !border-b !border-b-gray-300 leading-[120%] !h-10';

interface DeleteActionCellProps {
  row: ExternalCostRow;
  workspaceId: number | null;
  onDelete: (row: ExternalCostRow) => void | Promise<void>;
}

function DeleteActionCell({ row, workspaceId, onDelete }: DeleteActionCellProps) {
  const popoverRef = useRef<PopoverRef>(null);
  const [isDeletePopoverOpen, setIsDeletePopoverOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const canDelete = Boolean(row.id) && workspaceId !== null && !Number.isNaN(workspaceId);

  const handleClose = useCallback(() => {
    setIsDeletePopoverOpen(false);
    popoverRef.current?.hide();
  }, []);

  const handleVisibleChange = useCallback((visible: boolean) => {
    setIsDeletePopoverOpen(visible);
  }, []);

  const handleDelete = useCallback(async () => {
    setIsDeleting(true);
    try {
      const url = `${API_URL}/wb-external-costs/${row.id}?workspaceId=${workspaceId!}`;
      const res = await fetch(url, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });

      await handleResponse<unknown>(res);
      await onDelete(row);
      handleClose();
    } catch (e) {
      console.error(e instanceof Error ? e.message : 'Ошибка удаления');
    } finally {
      setIsDeleting(false);
    }
  }, [handleClose, onDelete, row, workspaceId]);

  if (!canDelete) return null;

  return (
    <Popover
      ref={popoverRef}
      trigger="click"
      placement="top"
      offset={8}
      visible={isDeletePopoverOpen}
      onVisibleChange={handleVisibleChange}
      clickOutSideClb={handleClose}
      zIndex={2000}
      content={
        <div className="w-39.75 h-30 p-4">
          <div className="text-xs text-gray-700 pb-2.25 border-b border-b-gray-20 mb-2">
            Удалить эту запись?
          </div>
          <div className="flex flex-col justify-center gap-1.5">
            <Button
              size="xs"
              variant="ghost"
              className="cursor-pointer font-medium text-red-600"
              disabled={isDeleting}
              onClick={handleDelete}
            >
              Удалить
            </Button>
            <Button
              variant="ghost"
              size="xs"
              onClick={handleClose}
              className="cursor-pointer font-medium text-gray-700"
              disabled={isDeleting}
            >
              Отменить
            </Button>
          </div>
        </div>
      }
    >
      <TrashIcon className="text-gray-600 hover:text-primary-500" />
    </Popover>
  );
}

type DateCellInputProps = { value: string } & React.ComponentPropsWithRef<'button'>;

function DateCellInput({ value, className, ref, ...props }: DateCellInputProps) {
  return (
    <button
      ref={ref}
      type="button"
      className={clsx(
        'w-38 h-full flex items-center justify-between text-center px-0 py-0 bg-transparent text-sm',
        '!cursor-pointer',
        className,
      )}
      {...props}
    >
      {value || '—'} <CalendarIcon />
    </button>
  );
}

function DatePickerPopperPortal({
  children,
  popperKey,
}: {
  children?: React.ReactNode;
  popperKey: string;
}) {
  if (!children) return null;
  if (typeof document === 'undefined') return <>{children}</>;
  return createPortal(
    <div className="!z-[9999]" data-external-costs-datepicker-popper={popperKey}>
      {children}
    </div>,
    document.body,
  );
}

interface UpsertCellProps {
  row: ExternalCostRow;
  onUpsert: (row: ExternalCostRow, updates: Partial<ExternalCostRow>) => void | Promise<void>;
}

function DateIntegrationCell({ row, onUpsert }: UpsertCellProps) {
  const selected = row.dateIntegration ? new Date(row.dateIntegration) : null;
  const safeSelected = selected && !Number.isNaN(selected.getTime()) ? selected : null;
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const popperKey = `external-costs-${String(row.id ?? 'na')}-dateIntegration`;
  const renderPopperContainer = useCallback(
    ({ children }: { children?: React.ReactNode }) => (
      <DatePickerPopperPortal popperKey={popperKey}>{children}</DatePickerPopperPortal>
    ),
    [popperKey],
  );

  useClickOutside(wrapperRef, (event) => {
    const target = event.target as HTMLElement | null;
    const popper = target?.closest(`[data-external-costs-datepicker-popper="${popperKey}"]`);
    if (popper) return;
    setIsOpen(false);
  });

  const handleOpen = useCallback(() => setIsOpen(true), []);

  const handleDateIntegrationChange = useCallback(
    (date: Date | null) => {
      const d = date ?? null;
      if (!d) return;
      void (async () => {
        await onUpsert(row, { dateIntegration: d.toISOString().slice(0, 10) });
        setIsOpen(false);
      })();
    },
    [onUpsert, row],
  );

  return (
    <div
      ref={wrapperRef}
      className="w-full h-full flex items-center justify-center text-center"
      onMouseDown={handleOpen}
      onClick={handleOpen}
    >
      <DatePicker
        selected={safeSelected}
        onChange={(date) => handleDateIntegrationChange((date as Date | null) ?? null)}
        open={isOpen}
        onCalendarClose={() => setIsOpen(false)}
        dateFormat="dd.MM.yyyy"
        locale={ru}
        showPopperArrow={false}
        popperPlacement="bottom-start"
        popperClassName="!z-[9999]"
        popperContainer={renderPopperContainer}
        wrapperClassName="react-datepicker--input-h-full w-full"
        customInput={<DateCellInput value={formatDateRu(row.dateIntegration)} />}
      />
    </div>
  );
}

function DateEndCell({ row, onUpsert }: UpsertCellProps) {
  const selected = row.dateEnd ? new Date(row.dateEnd) : null;
  const safeSelected = selected && !Number.isNaN(selected.getTime()) ? selected : null;
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const popperKey = `external-costs-${String(row.id ?? 'na')}-dateEnd`;
  const renderPopperContainer = useCallback(
    ({ children }: { children?: React.ReactNode }) => (
      <DatePickerPopperPortal popperKey={popperKey}>{children}</DatePickerPopperPortal>
    ),
    [popperKey],
  );

  useClickOutside(wrapperRef, (event) => {
    const target = event.target as HTMLElement | null;
    const popper = target?.closest(`[data-external-costs-datepicker-popper="${popperKey}"]`);
    if (popper) return;
    setIsOpen(false);
  });

  const handleOpen = useCallback(() => setIsOpen(true), []);

  const handleDateEndChange = useCallback(
    (date: Date | null) => {
      const d = date ?? null;
      if (!d) return;
      void (async () => {
        await onUpsert(row, { dateEnd: d.toISOString().slice(0, 10) });
        setIsOpen(false);
      })();
    },
    [onUpsert, row],
  );

  return (
    <div
      ref={wrapperRef}
      className="w-full h-full flex items-center justify-center text-center"
      onMouseDown={handleOpen}
      onClick={handleOpen}
    >
      <DatePicker
        selected={safeSelected}
        onChange={(date) => handleDateEndChange((date as Date | null) ?? null)}
        open={isOpen}
        onCalendarClose={() => setIsOpen(false)}
        dateFormat="dd.MM.yyyy"
        locale={ru}
        showPopperArrow={false}
        popperPlacement="bottom-start"
        popperClassName="!z-[9999]"
        popperContainer={renderPopperContainer}
        wrapperClassName="react-datepicker--input-h-full w-full"
        customInput={<DateCellInput value={formatDateRu(row.dateEnd)} />}
      />
    </div>
  );
}

export function getExternalCostsColumns({
  workspaceId,
  onDelete,
  onUpsert,
}: {
  workspaceId: number | null;
  onDelete: (row: ExternalCostRow) => void | Promise<void>;
  onUpsert: (row: ExternalCostRow, updates: Partial<ExternalCostRow>) => void | Promise<void>;
}): ColumnDef<ExternalCostRow>[] {
  const sourceCellStore = createEditableCellStore<ExternalCostRow, string | null>();
  const costsCellStore = createEditableCellStore<ExternalCostRow, number | null>();

  return [
    {
      id: 'product',
      header: 'Товар',
      accessorFn: (row): string => `${row.title || ''} ${row.nmId || ''}`.trim(),
      size: 250,
      enableHiding: true,
      cell: ({ row }) => <ExternalCostsProductCell row={row} />,
      meta: {
        thClassName: commonThClassName,
        tdClassName: '!bg-white !p-0',
        showSortIcon: true,
        getExportValue: (cell) => {
          const row = cell.row.original as ExternalCostRow;
          return `${row.title || ''} ${row.nmId || ''}`.trim();
        },
      },
    },
    {
      accessorKey: 'source',
      header: () => <div className="w-full text-left ml-4">Источник</div>,
      meta: {
        thClassName: clsx(commonThClassName, 'justify-start'),
        tdClassName: 'justify-start !flex-1 !basis-0 min-w-0 !bg-white !px-0 !max-h-15 !min-h-7.5',
        showSortIcon: true,
        isFluid: true,
      },
      cell: ({ cell, row }) => (
        <EditableCell<ExternalCostRow, string | null>
          cell={cell as Cell<ExternalCostRow, string | null>}
          editableCellStore={sourceCellStore}
          formatValue={(v) => String(v ?? '')}
          parseValue={(s) => s}
          onSave={async (parsedValue) => {
            await onUpsert(row.original, { source: parsedValue ?? '' });
          }}
        />
      ),
    },
    {
      accessorKey: 'dateIntegration',
      header: 'Дата поста/рилс',
      size: 182.5,
      cell: ({ row }) => <DateIntegrationCell row={row.original} onUpsert={onUpsert} />,
      meta: {
        thClassName: commonThClassName,
        tdClassName: '!bg-white p-0 cursor-pointer',
        showSortIcon: true,
      },
    },
    {
      accessorKey: 'dateEnd',
      header: 'Дата окончания',
      size: 182.5,
      cell: ({ row }) => <DateEndCell row={row.original} onUpsert={onUpsert} />,
      meta: {
        thClassName: commonThClassName,
        tdClassName: '!bg-white !p-0 cursor-pointer',
        showSortIcon: true,
      },
    },
    {
      accessorKey: 'costs',
      header: 'Затраты, руб',
      size: 181.5,
      cell: ({ cell, row }) => {
        const handleCostsSave = async (parsedValue: number | null) => {
          const next =
            typeof parsedValue === 'number' && !Number.isNaN(parsedValue)
              ? parsedValue
              : row.original.costs;
          await onUpsert(row.original, { costs: next });
        };

        return (
          <EditableCell<ExternalCostRow, number | null>
            cell={cell as Cell<ExternalCostRow, number | null>}
            editableCellStore={costsCellStore}
            formatValue={(v) => formatAsRubles(v)}
            parseValue={parseRubInput}
            onSave={handleCostsSave}
          />
        );
      },
      meta: {
        thClassName: clsx(commonThClassName, 'justify-end'),
        tdClassName: 'justify-center !bg-white !p-0',
        showSortIcon: true,
      },
    },
    {
      id: 'actions',
      header: 'Действия',
      size: 182.5,
      enableSorting: false,
      meta: {
        thClassName: commonThClassName,
        tdClassName: '!bg-gray-100 !p-0',
      },
      cell: ({ row }) => (
        <div className="w-full px-2 flex items-center justify-center gap-2">
          <DeleteActionCell row={row.original} workspaceId={workspaceId} onDelete={onDelete} />
        </div>
      ),
    },
  ];
}

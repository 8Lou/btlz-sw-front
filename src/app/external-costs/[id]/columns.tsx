'use client';

import type { Cell, ColumnDef } from '@tanstack/react-table';
import React, { useCallback } from 'react';
import clsx from 'clsx';
import type { ExternalCostRow } from './types';
import { ProductInfoCell } from '@/shared/ui/table/cells/ProductInfoCell';
import { EditableCell } from '@/shared/ui/table/cells/editable';
import { createEditableCellStore } from '@/shared/ui/table/cells/editable/useCreateEditableCellStore';
import { DeleteTableRowActionCell } from '@/shared/ui/table/cells/DeleteTableRowActionCell';
import TableDateField from '@/shared/ui/table/cells/TableDateField';
import { TruncatedTextWithTooltip } from '@/shared/ui/tooltip';

const commonThClassName =
  '!bg-gray-70 !font-medium shadow-none! !font-sans !border-b !border-b-gray-300 leading-[120%] !h-10';
const MAX_COST_INPUT_LENGTH = 15;
const DATE_PICKER_PORTAL_ID = 'external-costs-datepicker-portal';
const DATE_PICKER_POPPER_CLASS = 'external-costs-date-popper';

interface UpsertCellProps {
  row: ExternalCostRow;
  onUpsert: (row: ExternalCostRow, updates: Partial<ExternalCostRow>) => void | Promise<void>;
}

function DateIntegrationCell({ row, onUpsert }: UpsertCellProps) {
  const handleDateIntegrationChange = useCallback(
    async (value: string) => {
      await onUpsert(row, { dateIntegration: value });
    },
    [onUpsert, row],
  );

  return (
    <TableDateField
      value={row.dateIntegration}
      onChange={handleDateIntegrationChange}
      maxDate={row.dateEnd || undefined}
      portalId={DATE_PICKER_PORTAL_ID}
      popperClassName={DATE_PICKER_POPPER_CLASS}
    />
  );
}

function DateEndCell({ row, onUpsert }: UpsertCellProps) {
  const handleDateEndChange = useCallback(
    async (value: string) => {
      await onUpsert(row, { dateEnd: value });
    },
    [onUpsert, row],
  );

  return (
    <TableDateField
      value={row.dateEnd}
      onChange={handleDateEndChange}
      minDate={row.dateIntegration || undefined}
      portalId={DATE_PICKER_PORTAL_ID}
      popperClassName={DATE_PICKER_POPPER_CLASS}
    />
  );
}

const truncatedCellRender = (formattedValue: string) => (
  <TruncatedTextWithTooltip
    text={formattedValue}
    className="line-clamp-2! leading-6 wrap-anywhere text-left w-full min-w-0"
    position="bottom"
  />
);

const formatTextOrDash = (v: string | null | undefined): string =>
  typeof v === 'string' && v.trim() !== '' ? v : '—';

export function getExternalCostsColumns({
  onDelete,
  onUpsert,
}: {
  onDelete: (row: ExternalCostRow) => void | Promise<void>;
  onUpsert: (row: ExternalCostRow, updates: Partial<ExternalCostRow>) => void | Promise<void>;
}): ColumnDef<ExternalCostRow>[] {
  const sourceCellStore = createEditableCellStore<ExternalCostRow, string | null>();
  const costsCellStore = createEditableCellStore<ExternalCostRow, number | null>();
  const commentCellStore = createEditableCellStore<ExternalCostRow, string | null>();

  return [
    {
      id: 'product',
      header: 'Товар',
      accessorFn: (row): string => `${row.title || ''} ${row.nmId || ''}`.trim(),
      size: 250,
      enableHiding: true,
      cell: ({ row }) => (
        <ProductInfoCell
          photoUrl={row.original.photoUrl}
          title={row.original.title}
          nmId={row.original.nmId}
          vendorCode={row.original.vendorCode}
        />
      ),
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
      minSize: 360,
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
          displayClassName="justify-start content-center text-left"
          formatValue={formatTextOrDash}
          parseValue={(s) => s}
          maxLength={255}
          render={truncatedCellRender}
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
      size: 182.5,
      cell: ({ cell, row }) => {
        const handleCostsSave = async (parsedValue: number | null) => {
          const next =
            typeof parsedValue === 'number' && !Number.isNaN(parsedValue)
              ? parsedValue
              : row.original.costs;
          await onUpsert(row.original, { costs: next });
        };

        return (
          <EditableCell<ExternalCostRow>
            cell={cell as Cell<ExternalCostRow, number | null>}
            editableCellStore={costsCellStore}
            format="rub"
            fractionDigits={0}
            onSave={handleCostsSave}
            maxLength={MAX_COST_INPUT_LENGTH}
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
      accessorKey: 'comment',
      header: 'Комментарий',
      minSize: 360,
      meta: {
        thClassName: commonThClassName,
        tdClassName: '!bg-white p-0! overflow-hidden',
        showSortIcon: true,
      },
      cell: ({ cell, row }) => (
        <EditableCell<ExternalCostRow, string | null>
          cell={cell as Cell<ExternalCostRow, string | null>}
          editableCellStore={commentCellStore}
          formatValue={(v) => String(v ?? '—')}
          parseValue={(s) => s}
          displayClassName="justify-start content-center text-left"
          maxLength={255}
          render={truncatedCellRender}
          onSave={async (value) => onUpsert(row.original, { comment: value })}
        />
      ),
    },
    {
      id: 'actions',
      header: 'Действия',
      size: 120,
      enableSorting: false,
      meta: {
        thClassName: commonThClassName,
        tdClassName: '!bg-gray-100 !p-0',
      },
      cell: ({ row }) => (
        <div className="w-full px-2 flex items-center justify-center gap-2">
          <DeleteTableRowActionCell onDelete={async () => onDelete(row.original)} />
        </div>
      ),
    },
  ];
}

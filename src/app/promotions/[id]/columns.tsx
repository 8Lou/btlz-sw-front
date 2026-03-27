'use client';

import type { Cell, ColumnDef, ColumnMeta } from '@tanstack/react-table';
import React from 'react';
import type { PromotionRow } from '@/app/promotions/[id]/types';
import { formatLocalDateStringForDisplay } from '@/shared/utils/dateUtils';
import { ProductInfoCell } from '@/shared/ui/table/cells/ProductInfoCell';
import { EditableCell } from '@/shared/ui/table/cells/editable';
import { createEditableCellStore } from '@/shared/ui/table/cells/editable/useCreateEditableCellStore';

const commonThClassName =
  '!bg-header-purp/68 !font-medium !font-sans !border-b !border-b-gray-300 leading-[120%]';

const editableCellClassName = '!bg-white !p-0';
const nonEditableCellClassName = '!bg-gray-100';

const hasSrid = (row: PromotionRow) => Boolean(row.srid && String(row.srid).trim());

export function getPromotionColumns({
  onUpsert,
}: {
  onUpsert: (row: PromotionRow, updates: Partial<PromotionRow>) => void | Promise<void>;
}): ColumnDef<PromotionRow>[] {
  const countCellStore = createEditableCellStore<PromotionRow, number | null>();
  const priceWithSppCellStore = createEditableCellStore<PromotionRow, number | null>();

  const meta: ColumnMeta<PromotionRow, unknown> = {
    thClassName: commonThClassName,
    tdClassName: editableCellClassName,
  };

  const sridLockedTdClassName = (row: PromotionRow) =>
    hasSrid(row) ? nonEditableCellClassName : editableCellClassName;

  return [
    {
      accessorKey: 'date',
      header: 'Дата',
      size: 160,
      meta: {
        ...meta,
        tooltipText: 'Text',
        tdClassName: sridLockedTdClassName,
      },
      cell: ({ cell }) => formatLocalDateStringForDisplay(String(cell.getValue() ?? '')),
    },
    {
      accessorKey: 'srid',
      header: 'SRID',
      size: 160,
      meta: {
        ...meta,
        tdClassName: nonEditableCellClassName,
        tooltipText: 'Text',
      },
      cell: ({ cell }) => String(cell.getValue() ?? ''),
    },
    {
      accessorKey: 'barcode',
      header: 'Баркод',
      meta: {
        ...meta,
        tdClassName: nonEditableCellClassName,
        tooltipText: 'Text',
      },
      cell: ({ cell }) => String(cell.getValue() ?? ''),
    },
    {
      id: 'product',
      header: 'Товар',
      accessorFn: (row): string => `${row.title || ''} ${row.nmId || ''}`.trim(),
      size: 250,
      meta: {
        ...meta,
        tdClassName: nonEditableCellClassName,
        tooltipText: 'Text',
      },
      cell: ({ row }) => (
        <ProductInfoCell
          title={row.original.title}
          nmId={row.original.nmId}
          vendorCode={row.original.vendorCode}
        />
      ),
    },
    {
      accessorKey: 'count',
      header: 'Количество',
      size: 140,
      meta: {
        ...meta,
        tooltipText: 'Text',
        tdClassName: sridLockedTdClassName,
      },
      cell: ({ cell, row }) => {
        if (hasSrid(row.original)) return String(cell.getValue() ?? '');

        return (
          <EditableCell<PromotionRow>
            cell={cell as Cell<PromotionRow, number | null>}
            editableCellStore={countCellStore}
            format="number"
            fractionDigits={0}
            max={999999}
            onSave={async (parsedValue) => onUpsert(row.original, { count: parsedValue })}
          />
        );
      },
    },
    {
      accessorKey: 'priceWithSpp',
      header: 'Цена с СПП',
      size: 160,
      meta: {
        ...meta,
        tooltipText: 'Text',
        tdClassName: sridLockedTdClassName,
      },
      cell: ({ cell, row }) => {
        if (hasSrid(row.original)) return String(cell.getValue() ?? '');

        return (
          <EditableCell<PromotionRow>
            cell={cell as Cell<PromotionRow, number | null>}
            editableCellStore={priceWithSppCellStore}
            format="rub"
            fractionDigits={0}
            max={999999999999999}
            onSave={async (parsedValue) => onUpsert(row.original, { priceWithSpp: parsedValue })}
          />
        );
      },
    },
    {
      id: 'actions',
      header: 'Действия',
      meta: {
        ...meta,
        tooltipText: 'Text',
      },
      size: 182.5,
      enableSorting: false,
      cell: () => <div>Удалить</div>,
    },
  ];
}

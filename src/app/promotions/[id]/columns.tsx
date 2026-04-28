'use client';

import type { Cell, ColumnDef } from '@tanstack/react-table';
import React from 'react';
import clsx from 'clsx';
import type { PromotionRow } from '@/app/promotions/[id]/types';
import {
  formatCurrencyRubNullable,
  formatFractionPercentNullable,
  formatValueOrDash,
} from '@/utils/format';
import { ProductInfoCell } from '@/shared/ui/table/cells/ProductInfoCell';
import { EditableCell } from '@/shared/ui/table/cells/editable';
import { createEditableCellStore } from '@/shared/ui/table/cells/editable/useCreateEditableCellStore';
import { PromotionTypeCell } from '@/app/promotions/[id]/ui/PromotionTypeCell';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import { DeleteTableRowActionCell } from '@/shared/ui/table/cells/DeleteTableRowActionCell';
import TableDateField from '@/shared/ui/table/cells/TableDateField';
import { TruncatedTextWithTooltip } from '@/shared/ui/tooltip';

const truncatedCellRender = (formattedValue: string) => (
  <TruncatedTextWithTooltip
    text={formattedValue}
    className="line-clamp-2! leading-6 [overflow-wrap:anywhere] text-left"
    position="bottom"
  />
);

const formatTextOrDash = (v: string | null | undefined): string =>
  typeof v === 'string' && v.trim() !== '' ? v : '—';

const commonThClassName =
  '!bg-header-purple !font-medium !font-sans border-gray-400! leading-[120%] [&>div]:whitespace-pre-line shadow-none';

const editableCellClassName = '!bg-white !p-0 overflow-hidden';
const nonEditableCellClassName = '!bg-gray-100 !p-0 overflow-hidden';
const DATE_PICKER_PORTAL_ID = 'promotions-datepicker-portal';
const DATE_PICKER_POPPER_CLASS = 'promotions-date-popper';

const hasSrid = (row: PromotionRow) => Boolean(row.srid && String(row.srid).trim());

export function getPromotionColumns({
  onUpsert,
  onDelete,
}: {
  onUpsert: (row: PromotionRow, updates: Partial<PromotionRow>) => void | Promise<void>;
  onDelete: (row: PromotionRow) => Promise<void>;
}): ColumnDef<PromotionRow>[] {
  const countCellStore = createEditableCellStore<PromotionRow, number | null>();
  const priceWithSppCellStore = createEditableCellStore<PromotionRow, number | null>();
  const promoProductCostCellStore = createEditableCellStore<PromotionRow, number | null>();
  const promoBuyoutCostCellStore = createEditableCellStore<PromotionRow, number | null>();
  const commentCellStore = createEditableCellStore<PromotionRow, string | null>();
  const contractorCellStore = createEditableCellStore<PromotionRow, string | null>();

  const sridLockedTdClassName = (row: PromotionRow) =>
    hasSrid(row) ? nonEditableCellClassName : editableCellClassName;

  return [
    {
      accessorKey: 'date',
      header: 'Дата',
      size: 160,
      meta: {
        showSortIcon: true,
        thClassName: commonThClassName,
        tdClassName: sridLockedTdClassName,
      },
      cell: ({ row }) => (
        <TableDateField
          value={row.original.date ?? ''}
          readOnly={hasSrid(row.original)}
          onChange={async (value) => onUpsert(row.original, { date: value })}
          containerClassName="px-6"
          portalId={DATE_PICKER_PORTAL_ID}
          popperClassName={DATE_PICKER_POPPER_CLASS}
        />
      ),
    },
    {
      accessorKey: 'srid',
      header: 'SRID',
      size: 200,
      meta: {
        thClassName: commonThClassName,
        tdClassName: nonEditableCellClassName,
        showSortIcon: true,
      },
      cell: ({ cell }) => <span className="truncate">{String(cell.getValue() ?? '—')}</span>,
    },
    {
      accessorKey: 'barcode',
      header: 'Баркод',
      size: 160,
      meta: {
        thClassName: commonThClassName,
        tdClassName: nonEditableCellClassName,
        showSortIcon: true,
      },
      cell: ({ cell }) => String(cell.getValue() ?? '—'),
    },
    {
      id: 'product',
      header: 'Товар',
      accessorFn: (row): string => `${row.title || ''} ${row.nmId || ''}`.trim(),
      size: 250,
      meta: {
        thClassName: commonThClassName,
        tdClassName: nonEditableCellClassName,
        showSortIcon: true,
      },
      cell: ({ row }) => (
        <ProductInfoCell
          title={row.original.title}
          nmId={row.original.nmId}
          photoUrl={row.original.photoUrl}
          vendorCode={row.original.vendorCode}
        />
      ),
    },
    {
      accessorKey: 'count',
      header: 'Кол-во',
      size: 100,
      meta: {
        thClassName: commonThClassName,
        tdClassName: sridLockedTdClassName,
        showSortIcon: true,
      },
      cell: ({ cell, row }) => {
        if (hasSrid(row.original)) return String(cell.getValue() ?? '—');

        return (
          <EditableCell<PromotionRow>
            cell={cell as Cell<PromotionRow, number | null>}
            editableCellStore={countCellStore}
            format="number"
            fractionDigits={0}
            maxLength={4}
            onSave={async (value) => onUpsert(row.original, { count: value })}
          />
        );
      },
    },
    {
      accessorKey: 'priceWithSpp',
      header: 'Цена с СПП\n за 1 шт',
      size: 120,
      meta: {
        thClassName: commonThClassName,
        tdClassName: sridLockedTdClassName,
        showSortIcon: true,
        tooltipText: 'Фактическая цена продажи на ВБ',
      },
      cell: ({ cell, row }) => {
        if (hasSrid(row.original))
          return row.original.priceWithSpp == null
            ? '—'
            : formatCurrencyRubNullable(row.original.priceWithSpp);

        return (
          <EditableCell<PromotionRow>
            cell={cell as Cell<PromotionRow, number | null>}
            editableCellStore={priceWithSppCellStore}
            format="rub"
            fractionDigits={0}
            maxLength={10}
            onSave={async (value) => onUpsert(row.original, { priceWithSpp: value })}
          />
        );
      },
    },
    {
      accessorKey: 'promosType',
      header: 'Тип',
      size: 160,
      meta: {
        thClassName: commonThClassName,
        tdClassName: editableCellClassName,
        showSortIcon: true,
      },
      cell: ({ row }) => (
        <PromotionTypeCell
          value={row.original.promosType}
          onChange={async (next) => onUpsert(row.original, { promosType: next })}
        />
      ),
    },
    {
      accessorKey: 'promoProductCost',
      header: 'Перевод за\n товар 1 шт',
      size: 160,
      meta: {
        thClassName: commonThClassName,
        tdClassName: editableCellClassName,
        showSortIcon: true,
      },
      cell: ({ cell, row }) => (
        <EditableCell<PromotionRow>
          cell={cell as Cell<PromotionRow, number | null>}
          editableCellStore={promoProductCostCellStore}
          format="rub"
          fractionDigits={0}
          maxLength={9}
          onSave={async (value) => onUpsert(row.original, { promoProductCost: value })}
        />
      ),
    },
    {
      accessorKey: 'promoBuyoutCost',
      header: 'Затраты на\n выкуп 1 шт',
      size: 160,
      meta: {
        thClassName: commonThClassName,
        tdClassName: editableCellClassName,
        showSortIcon: true,
      },
      cell: ({ cell, row }) => (
        <EditableCell<PromotionRow>
          cell={cell as Cell<PromotionRow, number | null>}
          editableCellStore={promoBuyoutCostCellStore}
          format="rub"
          fractionDigits={0}
          maxLength={9}
          onSave={async (value) => onUpsert(row.original, { promoBuyoutCost: value })}
        />
      ),
    },
    {
      accessorKey: 'comment',
      header: 'Комментарий',
      minSize: 200,
      meta: {
        thClassName: commonThClassName,
        tdClassName: editableCellClassName,
        isFluid: true,
        showSortIcon: true,
      },
      cell: ({ cell, row }) => (
        <EditableCell<PromotionRow, string | null>
          cell={cell as Cell<PromotionRow, string | null>}
          editableCellStore={commentCellStore}
          formatValue={formatTextOrDash}
          parseValue={(s) => s}
          displayClassName="justify-start content-center text-left"
          maxLength={255}
          render={truncatedCellRender}
          onSave={async (value) => onUpsert(row.original, { comment: value })}
        />
      ),
    },
    {
      accessorKey: 'contractor',
      header: 'Подрядчик',
      size: 160,
      meta: {
        thClassName: commonThClassName,
        tdClassName: editableCellClassName,
        showSortIcon: true,
      },
      cell: ({ cell, row }) => (
        <EditableCell<PromotionRow, string | null>
          cell={cell as Cell<PromotionRow, string | null>}
          editableCellStore={contractorCellStore}
          formatValue={formatTextOrDash}
          parseValue={(s) => s}
          displayClassName="justify-start content-center text-left"
          maxLength={255}
          render={truncatedCellRender}
          onSave={async (value) => onUpsert(row.original, { contractor: value })}
        />
      ),
    },
    {
      accessorKey: 'review',
      header: 'Отзыв',
      size: 100,
      meta: {
        thClassName: commonThClassName,
        tdClassName: editableCellClassName,
        showSortIcon: true,
      },
      cell: ({ row }) => (
        <div className="w-full h-full flex items-center justify-center">
          <Checkbox
            checked={Boolean(row.original.review)}
            onChange={async (checked) => onUpsert(row.original, { review: checked })}
          />
        </div>
      ),
    },
    {
      accessorKey: 'cashback',
      header: () => 'Выплачен\n кешбэк',
      size: 100,
      meta: {
        thClassName: commonThClassName,
        tdClassName: editableCellClassName,
        showSortIcon: true,
      },
      cell: ({ row }) => (
        <div className="w-full h-full flex items-center justify-center">
          <Checkbox
            checked={Boolean(row.original.cashback)}
            onChange={async (checked) => onUpsert(row.original, { cashback: checked })}
          />
        </div>
      ),
    },
    {
      accessorKey: 'isReturned',
      header: 'Возврат',
      size: 100,
      meta: {
        thClassName: commonThClassName,
        tdClassName: (row: PromotionRow) =>
          row.isReturned ? clsx('!p-0', '!bg-danger-clarity') : nonEditableCellClassName,
        showSortIcon: true,
      },
      cell: ({ row }) => (
        <div
          className={clsx(
            'w-full h-full flex items-center justify-center text-sm',
            row.original.isReturned && 'text-danger-active font-medium',
          )}
        >
          {row.original.isReturned ? 'Да' : 'Нет'}
        </div>
      ),
    },
    {
      accessorKey: 'spp',
      header: 'СПП',
      size: 100,
      meta: {
        thClassName: commonThClassName,
        tdClassName: nonEditableCellClassName,
        showSortIcon: true,
      },
      cell: ({ row }) =>
        formatValueOrDash(row.original.spp, (v) => formatFractionPercentNullable(v, 0)),
    },
    {
      accessorKey: 'priceWithoutSpp',
      header: 'Цена без СПП\n за шт',
      size: 160,
      meta: {
        thClassName: commonThClassName,
        tdClassName: nonEditableCellClassName,
        showSortIcon: true,
      },
      cell: ({ row }) =>
        formatValueOrDash(row.original.priceWithoutSpp, (v) => formatCurrencyRubNullable(v)),
    },
    {
      accessorKey: 'sum',
      header: 'Итого сумма',
      size: 150,
      meta: {
        thClassName: commonThClassName,
        tdClassName: nonEditableCellClassName,
        showSortIcon: true,
      },
      cell: ({ row }) => formatValueOrDash(row.original.sum, (v) => formatCurrencyRubNullable(v)),
    },
    {
      accessorKey: 'promoTotalCost',
      header: 'Итого затраты',
      size: 150,
      meta: {
        thClassName: commonThClassName,
        tdClassName: nonEditableCellClassName,
        showSortIcon: true,
      },
      cell: ({ row }) =>
        formatValueOrDash(row.original.promoTotalCost, (v) => formatCurrencyRubNullable(v)),
    },
    {
      id: 'actions',
      header: 'Действия',
      meta: {
        thClassName: clsx(commonThClassName, 'border-l-1 border-l-gray-400'),
        tdClassName: nonEditableCellClassName,
      },
      size: 81,
      enableSorting: false,
      cell: ({ row }) => (
        <div className="w-full px-2 flex items-center justify-center gap-2">
          <DeleteTableRowActionCell onDelete={async () => onDelete(row.original)} />
        </div>
      ),
    },
  ];
}

'use client';

import React from 'react';
import clsx from 'clsx';
import { ImageCell } from '@/components/table/TableBody';
import ImageXIcon from '@/icons/ImageXIcon';
import { LucideMoreVertical } from '@/icons';
import { Row, Table } from '@tanstack/react-table';
import type { MonthlyPlanningRow } from '@/app/planning/month/[id]/model';
import Popover from '@/shared/ui/popover/PopoverWithTriggerRoot';
import { PopoverDeleteMenuContent } from '@/shared/ui/popover/PopoverDeleteMenuContent';
import { DeleteConfirmPopoverContent } from '@/shared/ui/popover/DeleteConfirmPopoverContent';
import { useProductCellDeleteFlow } from '@/app/planning/month/[id]/hooks/useProductCellDeleteFlow';
import { CopyButton } from '@/shared/ui/copy-button';

const portalPopoverSurfaceBase = clsx(
  'box-border! animate-none! rounded-lg! border! border-gray-300! bg-white!',
  '[&_.popover-inner]:!rounded-none [&_.popover-inner]:!bg-transparent [&_.popover-inner]:!shadow-none',
  '[&_.popover-inner-content]:!p-0',
  '[&_.popover-inner-content]:!text-[length:inherit] [&_.popover-inner-content]:!leading-[inherit]',
);

const deleteMenuPortalSurfaceClass = clsx(portalPopoverSurfaceBase, '!min-w-29 !w-29');

export default function ProductCell({
  row,
  table,
}: {
  row: Row<MonthlyPlanningRow>;
  table: Table<MonthlyPlanningRow>;
}) {
  const data = row.original;
  const productTitle = data.productTitle ?? '';
  const skuLine = `${data.nmId ?? ''} / ${data.vendorCode ?? ''}`;
  const imageUrl = data.productImageUrl || '';

  const {
    menuPopoverRef,
    confirmPopoverRef,
    isMenuOpen,
    isConfirmOpen,
    isDeleting,
    showActions,
    moreBtnVisible,
    onCellMouseEnter,
    onCellMouseLeave,
    closeMenu,
    handleMenuVisibleChange,
    handleOpenConfirm,
    closeConfirmModal,
    handleConfirmDelete,
  } = useProductCellDeleteFlow(data.nmId);

  const handleVisibleChange = (open: boolean) => {
    if (!open) closeConfirmModal();
  };

  const handleRowSelect = (e: React.MouseEvent) => {
    if (e.shiftKey) {
      row.toggleSelected();

      return;
    }

    const isSelected = row.getIsSelected();

    table.resetRowSelection();

    if (!isSelected) {
      row.toggleSelected(true);
    }
  };

  return (
    <div
      className={clsx('flex h-full min-h-full w-full', 'items-stretch gap-0.5')}
      data-skip-table-cell-selection
      onMouseEnter={onCellMouseEnter}
      onMouseLeave={onCellMouseLeave}
    >
      <div
        className={clsx(
          'group relative box-border flex h-full min-h-full w-full',
          'cursor-pointer items-center justify-between gap-2 overflow-hidden p-2',
        )}
        onClick={handleRowSelect}
      >
        <div className={clsx('flex min-w-0 flex-1', 'items-center overflow-hidden')}>
          <div className={clsx('mr-2.5 h-8 w-8 shrink-0', '[&_img]:h-8 [&_img]:w-8')}>
            {imageUrl ? (
              <ImageCell imageUrl={imageUrl} width={32} height={32} />
            ) : (
              <div
                className={clsx(
                  'flex h-full items-center justify-center rounded border border-dashed border-gray-300',
                  'bg-gray-40 text-center text-xs text-gray-500',
                )}
              >
                <ImageXIcon />
              </div>
            )}
          </div>
          <div className={clsx('min-w-0 flex-1', 'overflow-hidden')}>
            <div
              className={clsx(
                'max-w-full overflow-hidden text-ellipsis whitespace-nowrap',
                'text-sm text-gray-900',
              )}
              title={productTitle || undefined}
            >
              {productTitle}
            </div>
            <div
              className={clsx(
                'max-w-full overflow-hidden text-ellipsis whitespace-nowrap text-xs',
                'text-gray-700',
              )}
              title={skuLine.trim() ? skuLine : undefined}
            >
              {skuLine}
            </div>
          </div>
        </div>

        {data.nmId != null && (
          <div
            className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <CopyButton textToCopy={String(data.nmId)} />
          </div>
        )}
      </div>

      {showActions ? (
        <div className={clsx('flex shrink-0', 'items-center pr-0.5')}>
          <div
            className={clsx(
              'relative grid size-7 shrink-0 grid-cols-1 grid-rows-1',
              'place-items-center',
            )}
          >
            <div
              className={clsx(
                'pointer-events-none z-0 col-start-1 row-start-1 flex size-7',
                'items-center justify-center',
              )}
            >
              <Popover
                ref={confirmPopoverRef}
                trigger="click"
                placement="bottomRight"
                offset={4}
                visible={isConfirmOpen}
                onVisibleChange={handleVisibleChange}
                clickOutSideClb={closeConfirmModal}
                zIndex={2100}
                content={
                  <DeleteConfirmPopoverContent
                    onClose={closeConfirmModal}
                    onConfirm={handleConfirmDelete}
                    isLoading={isDeleting}
                  />
                }
              >
                <span className="block size-7" aria-hidden />
              </Popover>
            </div>
            <div
              className={clsx(
                'z-10 col-start-1 row-start-1 flex size-7',
                'items-center justify-center',
              )}
            >
              <Popover
                ref={menuPopoverRef}
                trigger="click"
                placement="bottomLeft"
                offset={4}
                visible={isMenuOpen}
                onVisibleChange={handleMenuVisibleChange}
                clickOutSideClb={closeMenu}
                zIndex={2000}
                portalClassName={deleteMenuPortalSurfaceClass}
                content={<PopoverDeleteMenuContent onDeleteClick={handleOpenConfirm} />}
              >
                <button
                  type="button"
                  className={clsx(
                    'relative z-10 m-0 box-border flex size-7 cursor-pointer items-center justify-center',
                    'rounded border-0 bg-transparent p-0 text-gray-600',
                    'transition-opacity duration-150',
                    moreBtnVisible
                      ? 'pointer-events-auto opacity-100'
                      : 'pointer-events-none opacity-0',
                  )}
                  aria-label="Действия с товаром"
                >
                  <LucideMoreVertical size={18} aria-hidden />
                </button>
              </Popover>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

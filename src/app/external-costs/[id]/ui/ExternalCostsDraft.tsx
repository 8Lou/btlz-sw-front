import clsx from 'clsx';
import { CheckIcon2, CrossIcon, PlusIcon } from '@/icons';
import { Button } from '@/shared/ui/button';
import type { PinnedRowRenderProps, TableCellDescriptor } from '@/shared/ui/table/TableBodyRow';
import type { ExternalCostRow } from '../types';
import TableDateField from '@/shared/ui/table/cells/TableDateField';
import Input from '@/shared/ui/input/Input';
import React, { useCallback, useRef, useState } from 'react';
import type { PopoverRef } from '@/shared/ui/popover/types';
import Popover from '@/shared/ui/popover/PopoverWithTriggerRoot';
import ProductSelectModal from '@/app/planning/month/[id]/ui/ProductSelectModal';
import productCellStyles from '@/app/planning/month/[id]/ui/cells/ProductCell.module.scss';
import { useWbCards } from '@/hooks/useWbCards';
import styles from './ExternalCostsDraft.module.scss';
const MAX_COST_INPUT_LENGTH = 15;
const sanitizeCostsInput = (value: string): string =>
  value.replace(/\D/g, '').slice(0, MAX_COST_INPUT_LENGTH);

interface Props extends PinnedRowRenderProps<ExternalCostRow> {
  draftRow: ExternalCostRow | null;
  workspaceId: number | null;
  onDraftChange: (updates: Partial<ExternalCostRow>) => void;
  onDraftConfirm: () => void;
  onDraftCancel: () => void;
}

interface DraftCellProps {
  descriptor: TableCellDescriptor<ExternalCostRow>;
  TableCellComponent: Props['TableCellComponent'];
  children: React.ReactNode;
}

function DraftCell({ descriptor, TableCellComponent, children }: DraftCellProps) {
  return (
    <TableCellComponent
      width={descriptor.width}
      isSeparator={descriptor.isSeparator}
      isEditable={descriptor.isEditable}
      className={clsx('bg-primary/5!', 'p-2', styles.draftCellAppear)}
      style={descriptor.style}
      rowIndex={descriptor.row.index}
      colIndex={descriptor.index}
    >
      {children}
    </TableCellComponent>
  );
}

const datePickerClassName = `bg-background 
  rounded-md border border-gray-300
  transition-all duration-200 ease-in-out
  focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/20`;
const DATE_PICKER_PORTAL_ID = 'external-costs-datepicker-portal';
const DATE_PICKER_POPPER_CLASS = 'external-costs-date-popper';

export default function ExternalCostsDraft({
  TableCellComponent,
  draftRow,
  workspaceId,
  pinnedLeftCells,
  unpinnedCells,
  pinnedRightCells,
  onDraftChange,
  onDraftConfirm,
  onDraftCancel,
}: Props) {
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const productPopoverRef = useRef<PopoverRef>(null);
  const { items: productOptions } = useWbCards(workspaceId, isProductModalOpen);

  const selectedProduct =
    productOptions.find((product) => Number(product.nmId) === draftRow?.nmId) ?? null;

  const hasValidDateRange =
    !draftRow?.dateIntegration ||
    !draftRow?.dateEnd ||
    draftRow.dateEnd >= draftRow.dateIntegration;

  const isDraftValid =
    typeof draftRow?.nmId === 'number' &&
    !Number.isNaN(draftRow.nmId) &&
    Boolean(draftRow?.source?.trim()) &&
    Boolean(draftRow?.dateIntegration) &&
    Boolean(draftRow?.dateEnd) &&
    hasValidDateRange &&
    typeof draftRow?.costs === 'number' &&
    !Number.isNaN(draftRow.costs);

  const handleCostsChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = sanitizeCostsInput(event.target.value);

    onDraftChange({
      costs: nextValue === '' ? null : Number(nextValue),
    });
  };

  const handleProductModalClose = useCallback(() => {
    setIsProductModalOpen(false);
    productPopoverRef.current?.hide();
  }, []);

  const handleProductApply = useCallback(
    (selectedIds: number[]) => {
      const nextNmId = selectedIds[0];

      if (typeof nextNmId !== 'number' || Number.isNaN(nextNmId)) {
        handleProductModalClose();
        return;
      }

      onDraftChange({
        nmId: nextNmId,
      });
      handleProductModalClose();
    },
    [handleProductModalClose, onDraftChange],
  );

  const renderActionCell = (descriptor: TableCellDescriptor<ExternalCostRow>) => (
    <DraftCell key={descriptor.key} descriptor={descriptor} TableCellComponent={TableCellComponent}>
      <div className="w-full px-2 flex items-center justify-center gap-2">
        <Button
          size="xs"
          variant="ghost"
          aria-label="Подтвердить черновик"
          disabled={!isDraftValid}
          onClick={onDraftConfirm}
          leftIcon={
            <CheckIcon2
              width={24}
              height={24}
              className={clsx(isDraftValid ? 'fill-success' : 'fill-success/20')}
              color="current"
            />
          }
        />
        <Button
          size="xs"
          variant="ghost"
          aria-label="Отменить черновик"
          onClick={onDraftCancel}
          leftIcon={<CrossIcon width={24} height={24} />}
        />
      </div>
    </DraftCell>
  );

  const renderDescriptor = (descriptor: TableCellDescriptor<ExternalCostRow>) => {
    switch (descriptor.cell.column.id) {
      case 'product':
        return (
          <DraftCell
            key={descriptor.key}
            descriptor={descriptor}
            TableCellComponent={TableCellComponent}
          >
            <Popover
              ref={productPopoverRef}
              trigger="click"
              placement="bottom"
              offset={4}
              visible={isProductModalOpen}
              onVisibleChange={setIsProductModalOpen}
              className={productCellStyles.popoverWrapper}
              clickOutSideClb={handleProductModalClose}
              content={
                <ProductSelectModal
                  isOpen={isProductModalOpen}
                  onClose={handleProductModalClose}
                  items={productOptions}
                  selectedProductIds={typeof draftRow?.nmId === 'number' ? [draftRow.nmId] : []}
                  mode="single"
                  onApply={handleProductApply}
                />
              }
            >
              <div
                className={clsx(
                  'flex items-center justify-center w-full h-full',
                  'bg-background border-2 border-dashed rounded-md border-primary/20',
                  'cursor-pointer',
                )}
              >
                {selectedProduct ? (
                  <div>{selectedProduct.nmId}</div>
                ) : (
                  <PlusIcon width={20} height={20} color="var(--color-primary-500)" />
                )}
              </div>
            </Popover>
          </DraftCell>
        );

      case 'source':
        return (
          <DraftCell
            key={descriptor.key}
            descriptor={descriptor}
            TableCellComponent={TableCellComponent}
          >
            <div className="w-full">
              <Input
                type="text"
                placeholder="Введите"
                className="bg-background!"
                value={draftRow?.source ?? ''}
                onChange={(event) => onDraftChange({ source: event.target.value })}
              />
            </div>
          </DraftCell>
        );

      case 'dateIntegration':
        return (
          <DraftCell
            key={descriptor.key}
            descriptor={descriptor}
            TableCellComponent={TableCellComponent}
          >
            <TableDateField
              value={draftRow?.dateIntegration ?? ''}
              onChange={(value) => onDraftChange({ dateIntegration: value })}
              maxDate={draftRow?.dateEnd ?? undefined}
              containerClassName={datePickerClassName}
              portalId={DATE_PICKER_PORTAL_ID}
              popperClassName={DATE_PICKER_POPPER_CLASS}
            />
          </DraftCell>
        );

      case 'dateEnd':
        return (
          <DraftCell
            key={descriptor.key}
            descriptor={descriptor}
            TableCellComponent={TableCellComponent}
          >
            <TableDateField
              value={draftRow?.dateEnd ?? ''}
              onChange={(value) => onDraftChange({ dateEnd: value })}
              minDate={draftRow?.dateIntegration ?? undefined}
              containerClassName={datePickerClassName}
              portalId={DATE_PICKER_PORTAL_ID}
              popperClassName={DATE_PICKER_POPPER_CLASS}
            />
          </DraftCell>
        );

      case 'costs':
        return (
          <DraftCell
            key={descriptor.key}
            descriptor={descriptor}
            TableCellComponent={TableCellComponent}
          >
            <Input
              type="number"
              placeholder="0"
              className="bg-background!"
              value={draftRow?.costs ?? ''}
              maxLength={MAX_COST_INPUT_LENGTH}
              onChange={handleCostsChange}
            />
          </DraftCell>
        );

      case 'actions':
        return renderActionCell(descriptor);

      default:
        return (
          <DraftCell
            key={descriptor.key}
            descriptor={descriptor}
            TableCellComponent={TableCellComponent}
          >
            <div className="w-full h-full" />
          </DraftCell>
        );
    }
  };

  return (
    <>
      {pinnedLeftCells.map(renderDescriptor)}
      {unpinnedCells.map(renderDescriptor)}
      {pinnedRightCells.map(renderDescriptor)}
    </>
  );
}

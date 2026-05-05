import clsx from 'clsx';
import { CheckIcon2, CrossIcon } from '@/icons';
import { Button } from '@/shared/ui/button';
import type {
  PinnedRowRenderProps,
  TableCellDescriptor,
} from '@/shared/ui/table/TableBodyRow.types';
import type { ExternalCostRow } from '../types';
import {
  getExternalCostDraftErrors,
  isExternalCostDraftValid,
} from '@/app/external-costs/[id]/utils/upsertRow';
import TableDateField from '@/shared/ui/table/cells/TableDateField';
import Input from '@/shared/ui/input/Input';
import React, { useState } from 'react';
import { WbCardsProductPicker } from '@/shared/ui/wb-cards/WbCardsProductPicker';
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
      className={clsx('bg-transparent!', 'p-2', styles.draftCellAppear)}
      style={descriptor.style}
      rowIndex={descriptor.row.index}
      colIndex={descriptor.index}
    >
      {children}
    </TableCellComponent>
  );
}

const datePickerClassName = `[&_button]:p-3 [&_button]:w-full bg-white 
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
  const [showRequiredHints, setShowRequiredHints] = useState(false);
  const isDraftValid = isExternalCostDraftValid(draftRow);
  const draftErrors = getExternalCostDraftErrors(draftRow, showRequiredHints);

  const handleCostsChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = sanitizeCostsInput(event.target.value);

    handleDraftChange({
      costs: nextValue === '' ? null : Number(nextValue),
    });
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.currentTarget.blur();
    }
  };

  const handleDraftChange = (updates: Partial<ExternalCostRow>) => {
    setShowRequiredHints(true);
    onDraftChange(updates);
  };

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
            <WbCardsProductPicker
              error={draftErrors.nmId}
              workspaceId={workspaceId}
              selectedNmId={draftRow?.nmId ?? null}
              onSelect={(nmId) => handleDraftChange({ nmId })}
            />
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
                error={draftErrors.source}
                className="bg-white!"
                value={draftRow?.source ?? ''}
                onChange={(event) => handleDraftChange({ source: event.target.value })}
                onKeyDown={handleKeyDown}
                maxLength={255}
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
              error={draftErrors.dateIntegration}
              value={draftRow?.dateIntegration ?? ''}
              onChange={(value) => handleDraftChange({ dateIntegration: value })}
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
              error={draftErrors.dateEnd}
              value={draftRow?.dateEnd ?? ''}
              onChange={(value) => handleDraftChange({ dateEnd: value })}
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
              error={draftErrors.costs}
              className="bg-white!"
              value={draftRow?.costs ?? ''}
              maxLength={MAX_COST_INPUT_LENGTH}
              onChange={handleCostsChange}
              onKeyDown={handleKeyDown}
            />
          </DraftCell>
        );

      case 'comment':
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
                className="bg-white!"
                value={draftRow?.comment ?? ''}
                onChange={(event) => handleDraftChange({ comment: event.target.value })}
                onKeyDown={handleKeyDown}
                maxLength={255}
              />
            </div>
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

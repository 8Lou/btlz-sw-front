import clsx from 'clsx';
import { CheckIcon2, CrossIcon } from '@/icons';
import { Button } from '@/shared/ui/button';
import type { PinnedRowRenderProps, TableCellDescriptor } from '@/shared/ui/table/TableBodyRow';
import { PromotionRow } from '@/app/promotions/[id]/types';
import Input from '@/shared/ui/input/Input';
import TableDateField from '@/shared/ui/table/cells/TableDateField';
import { PromotionTypeCell } from '@/app/promotions/[id]/ui/PromotionTypeCell';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import { isPromotionDraftValid, parseNumberOrNull } from '@/app/promotions/[id]/utils/upsertRow';
import { PromotionDraftProductPicker } from '@/app/promotions/[id]/ui/PromotionDraftProductPicker';
import { BlockedInput } from '@/shared/ui/inputs/BlockedInput';
import styles from './PromotionDraft.module.scss';

interface Props extends PinnedRowRenderProps<PromotionRow> {
  draftRow: PromotionRow | null;
  workspaceId: number | null;
  onDraftChange: (updates: Partial<PromotionRow>) => void;
  onDraftConfirm: () => void;
  onDraftCancel: () => void;
}

interface DraftCellProps {
  descriptor: TableCellDescriptor<PromotionRow>;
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

const INPUT_WRAPPER_CLASS_NAME = `[&_button]:p-2 bg-background 
  rounded-md border border-gray-300
  transition-all duration-200 ease-in-out
  focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/20`;
const DATE_PICKER_PORTAL_ID = 'promotions-datepicker-portal';
const DATE_PICKER_POPPER_CLASS = 'promotions-date-popper';

export default function PromotionDraft({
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
  const hasSrid = Boolean(draftRow?.srid?.trim());
  const isDraftValid = isPromotionDraftValid(draftRow);

  const renderActionCell = (descriptor: TableCellDescriptor<PromotionRow>) => (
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

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.currentTarget.blur();
    }
  };

  const renderDescriptor = (descriptor: TableCellDescriptor<PromotionRow>) => {
    switch (descriptor.cell.column.id) {
      case 'date':
        return (
          <DraftCell
            key={descriptor.key}
            descriptor={descriptor}
            TableCellComponent={TableCellComponent}
          >
            {hasSrid ? (
              <BlockedInput />
            ) : (
              <TableDateField
                value={draftRow?.date ?? ''}
                onChange={(value) => onDraftChange({ date: value })}
                containerClassName={INPUT_WRAPPER_CLASS_NAME}
                portalId={DATE_PICKER_PORTAL_ID}
                popperClassName={DATE_PICKER_POPPER_CLASS}
              />
            )}
          </DraftCell>
        );

      case 'srid':
        return (
          <DraftCell
            key={descriptor.key}
            descriptor={descriptor}
            TableCellComponent={TableCellComponent}
          >
            <Input
              type="text"
              placeholder="Введите"
              className="bg-background!"
              value={draftRow?.srid ?? ''}
              onChange={(event) => onDraftChange({ srid: event.target.value })}
              onKeyDown={handleKeyDown}
            />
          </DraftCell>
        );

      case 'product':
        return (
          <DraftCell
            key={descriptor.key}
            descriptor={descriptor}
            TableCellComponent={TableCellComponent}
          >
            {hasSrid ? (
              <BlockedInput />
            ) : (
              <PromotionDraftProductPicker
                workspaceId={workspaceId}
                selectedNmId={draftRow?.nmId ?? null}
                onSelect={(nmId) => onDraftChange({ nmId })}
              />
            )}
          </DraftCell>
        );

      case 'count':
        return (
          <DraftCell
            key={descriptor.key}
            descriptor={descriptor}
            TableCellComponent={TableCellComponent}
          >
            {hasSrid ? (
              <BlockedInput />
            ) : (
              <Input
                placeholder="0"
                className="bg-background!"
                value={draftRow?.count ?? ''}
                maxLength={4}
                onChange={(event) =>
                  onDraftChange({ count: parseNumberOrNull(event.target.value) })
                }
                onKeyDown={handleKeyDown}
              />
            )}
          </DraftCell>
        );

      case 'priceWithSpp':
        return (
          <DraftCell
            key={descriptor.key}
            descriptor={descriptor}
            TableCellComponent={TableCellComponent}
          >
            {hasSrid ? (
              <BlockedInput />
            ) : (
              <Input
                placeholder="0"
                className="bg-background!"
                value={draftRow?.priceWithSpp ?? ''}
                maxLength={10}
                onChange={(event) =>
                  onDraftChange({ priceWithSpp: parseNumberOrNull(event.target.value) })
                }
                onKeyDown={handleKeyDown}
              />
            )}
          </DraftCell>
        );

      case 'promosType':
        return (
          <DraftCell
            key={descriptor.key}
            descriptor={descriptor}
            TableCellComponent={TableCellComponent}
          >
            <PromotionTypeCell
              className={INPUT_WRAPPER_CLASS_NAME}
              value={draftRow?.promosType ?? null}
              onChange={(next) => onDraftChange({ promosType: next })}
            />
          </DraftCell>
        );

      case 'promoProductCost':
        return (
          <DraftCell
            key={descriptor.key}
            descriptor={descriptor}
            TableCellComponent={TableCellComponent}
          >
            <Input
              placeholder="0"
              className="bg-background!"
              value={draftRow?.promoProductCost ?? ''}
              maxLength={9}
              onChange={(event) =>
                onDraftChange({ promoProductCost: parseNumberOrNull(event.target.value) })
              }
              onKeyDown={handleKeyDown}
            />
          </DraftCell>
        );

      case 'promoBuyoutCost':
        return (
          <DraftCell
            key={descriptor.key}
            descriptor={descriptor}
            TableCellComponent={TableCellComponent}
          >
            <Input
              placeholder="0"
              className="bg-background!"
              value={draftRow?.promoBuyoutCost ?? ''}
              maxLength={9}
              onChange={(event) =>
                onDraftChange({ promoBuyoutCost: parseNumberOrNull(event.target.value) })
              }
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
                className="bg-background!"
                value={draftRow?.comment ?? ''}
                onChange={(event) => onDraftChange({ comment: event.target.value })}
                onKeyDown={handleKeyDown}
              />
            </div>
          </DraftCell>
        );

      case 'contractor':
        return (
          <DraftCell
            key={descriptor.key}
            descriptor={descriptor}
            TableCellComponent={TableCellComponent}
          >
            <Input
              type="text"
              placeholder="Введите"
              className="bg-background!"
              value={draftRow?.contractor ?? ''}
              onChange={(event) => onDraftChange({ contractor: event.target.value })}
              onKeyDown={handleKeyDown}
            />
          </DraftCell>
        );

      case 'review':
        return (
          <DraftCell
            key={descriptor.key}
            descriptor={descriptor}
            TableCellComponent={TableCellComponent}
          >
            <div className="w-full h-full flex items-center justify-center">
              <Checkbox
                checked={Boolean(draftRow?.review)}
                onChange={(checked) => onDraftChange({ review: checked })}
              />
            </div>
          </DraftCell>
        );

      case 'cashback':
        return (
          <DraftCell
            key={descriptor.key}
            descriptor={descriptor}
            TableCellComponent={TableCellComponent}
          >
            <div className="w-full h-full flex items-center justify-center">
              <Checkbox
                checked={Boolean(draftRow?.cashback)}
                onChange={(checked) => onDraftChange({ cashback: checked })}
              />
            </div>
          </DraftCell>
        );

      case 'isReturned':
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

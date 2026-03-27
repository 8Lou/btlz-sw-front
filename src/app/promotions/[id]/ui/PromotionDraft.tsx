import clsx from 'clsx';
import { CheckIcon2, CrossIcon } from '@/icons';
import { Button } from '@/shared/ui/button';
import type { PinnedRowRenderProps, TableCellDescriptor } from '@/shared/ui/table/TableBodyRow';
import { PromotionRow } from '@/app/promotions/[id]/types';
import Input from '@/shared/ui/input/Input';

interface Props extends PinnedRowRenderProps<PromotionRow> {
  draftRow: PromotionRow | null;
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
      className={clsx('bg-primary/5!', 'p-2')}
      style={descriptor.style}
      rowIndex={descriptor.row.index}
      colIndex={descriptor.index}
    >
      {children}
    </TableCellComponent>
  );
}

export default function PromotionDraft({
  TableCellComponent,
  draftRow,
  pinnedLeftCells,
  unpinnedCells,
  pinnedRightCells,
  onDraftChange,
  onDraftConfirm,
  onDraftCancel,
}: Props) {
  const isDraftValid = true;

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

  const renderDescriptor = (descriptor: TableCellDescriptor<PromotionRow>) => {
    switch (descriptor.cell.column.id) {
      case 'sid':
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
                value={draftRow?.sid ?? ''}
                onChange={(event) => onDraftChange({ sid: event.target.value })}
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

import clsx from 'clsx';
import { CheckIcon2, CrossIcon } from '@/icons';
import { Button } from '@/shared/ui/button';
import type { PinnedRowRenderProps, TableCellDescriptor } from '@/shared/ui/table/TableBodyRow';
import type { ExternalCostRow } from '../types';

interface Props extends PinnedRowRenderProps<ExternalCostRow> {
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
      className={clsx(descriptor.className, 'bg-primary-50')}
      style={descriptor.style}
      rowIndex={descriptor.row.index}
      colIndex={descriptor.index}
    >
      {children}
    </TableCellComponent>
  );
}

export default function ExternalCostsDraft({
  TableCellComponent,
  pinnedLeftCells,
  unpinnedCells,
  pinnedRightCells,
  onDraftConfirm,
  onDraftCancel,
}: Props) {
  const renderActionCell = (descriptor: TableCellDescriptor<ExternalCostRow>) => (
    <DraftCell key={descriptor.key} descriptor={descriptor} TableCellComponent={TableCellComponent}>
      <div className="w-full px-2 flex items-center justify-center gap-2">
        <Button
          size="xs"
          variant="ghost"
          className="text-primary-600"
          aria-label="Подтвердить черновик"
          onClick={onDraftConfirm}
          leftIcon={<CheckIcon2 />}
        />
        <Button
          size="xs"
          variant="ghost"
          className="text-gray-700"
          aria-label="Отменить черновик"
          onClick={onDraftCancel}
          leftIcon={<CrossIcon />}
        />
      </div>
    </DraftCell>
  );

  const renderDescriptor = (descriptor: TableCellDescriptor<ExternalCostRow>) => {
    if (descriptor.cell.column.id === 'actions') {
      return renderActionCell(descriptor);
    }

    return (
      <DraftCell
        key={descriptor.key}
        descriptor={descriptor}
        TableCellComponent={TableCellComponent}
      >
        <div className="w-full h-full" />
      </DraftCell>
    );
  };

  return (
    <>
      {pinnedLeftCells.map(renderDescriptor)}
      {unpinnedCells.map(renderDescriptor)}
      {pinnedRightCells.map(renderDescriptor)}
    </>
  );
}

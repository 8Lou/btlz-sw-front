import TableCell from '@/components/table/TableCell';
import { ChevronDownIcon } from '@/icons';
import useExpenseAccountingStore from '../../model/useExpenseAccounting';

type Props = {
  nmId: number;
};

/**
 * Component for displaying SKU cell.
 */
function SkuCell({ nmId }: Props) {
  const { toggle: open } = useExpenseAccountingStore();

  return (
    <>
      <TableCell className="cursor-pointer" onClick={() => open(nmId)}>
        <div className="flex h-full items-center justify-center">
          {nmId} <ChevronDownIcon className="ml-2" color="#99a1b7" />
        </div>
      </TableCell>

      {/* <FloatingPortal>
        {isMounted && (
          <FloatingFocusManager context={context} modal={true}>
            <div
              ref={refs.setFloating}
              className="z-9999"
              style={{
                ...floatingStyles,
              }}
              {...getFloatingProps()}
            >
              <div
                className={clsx(
                  'transition-opacity duration-50 border-t border-b border-gray-300',
                  'before:content-[""] before:absolute before:inset-0 before:pointer-events-none',
                  middlewareData.hide?.referenceHidden ? 'opacity-0' : 'opacity-100',
                  placement === 'top-start'
                    ? 'before:shadow-popover-md-top'
                    : 'before:shadow-popover-md',
                )}
                style={{
                  ...styles,
                }}
              >
                {workspaceId && (
                  <ExpenseAccounting
                    nmId={nmId}
                    workspaceId={workspaceId}
                    productOptions={productOptions}
                    onClose={handleClose}
                    onHasDraftChanges={handelHasDraftChanges}
                  />
                )}
              </div>
            </div>
          </FloatingFocusManager>
        )}
      </FloatingPortal> */}
    </>
  );
}

export default SkuCell;

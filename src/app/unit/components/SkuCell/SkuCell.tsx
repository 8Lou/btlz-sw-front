import TableCell from '@/components/table/TableCell';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';
import {
  ExpenseAccounting,
  ProductOption,
  useRowPopover,
  useTableContext,
} from '@/features/unit/expense-accounting';
import { useMeasure } from '@/shared/lib/use-measure';
import { FloatingFocusManager, FloatingPortal, useTransitionStyles } from '@floating-ui/react';
import clsx from 'clsx';
import { ChevronDownIcon } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

type Props = {
  nmId: number;
  productOptions: ProductOption[];
  index: number;
};

/**
 * Component for displaying SKU cell. On click shows expense management table {@link ExpenseAccounting}.
 */
function SkuCell({ nmId, index, productOptions }: Props) {
  const workspaceId = useWorkspaceId();

  const [isOpen, setIsOpen] = useState(false);
  const cellRef = useRef<HTMLDivElement | null>(null);

  const { tableRef } = useTableContext();
  const [measureRef, tableRect] = useMeasure({ enabled: isOpen, debounce: 100 });

  const [rowRef, setRowRef] = useState<HTMLElement | null>(null);

  const tableWidth = tableRect?.width ? tableRect?.width - 2 : null;

  const [hasDraftChanges, setHasDraftChanges] = useState(false);

  useEffect(() => {
    if (tableRef?.current && measureRef) {
      measureRef(tableRef.current);
    }

    return () => {
      if (measureRef) {
        measureRef(null);
      }
    };
  }, [tableRef, measureRef, isOpen]);

  useLayoutEffect(() => {
    if (isOpen && cellRef.current) {
      // We use closest to find the row element by data attribute because:
      // 1. In the virtualized table architecture, cells and rows may be in separate DOM containers
      // 2. Rows are dynamically added/removed during scrolling (virtualization)
      // 3. There's no direct access to the row DOM element from the cell component
      // 4. data-row-index is a stable identifier assigned higher in the component hierarchy
      // 5. This approach works reliably regardless of the table's internal rendering structure

      const foundRow = cellRef.current.closest(`[data-row-index="${index}"]`) as HTMLElement | null;

      if (foundRow) {
        setRowRef(foundRow);
      } else {
        if (process.env.NODE_ENV === 'development') {
          console.warn(`Row with index ${index} not found`);
        }
        setRowRef(null);
      }
    } else {
      setRowRef(null);
    }
  }, [isOpen, index]);

  const {
    getReferenceProps,
    context,
    getFloatingProps,
    refs,
    floatingStyles,
    middlewareData,
    placement,
  } = useRowPopover({
    isOpen,
    setIsOpen,
    reference: rowRef,
    tableWidth,
    hasDraftChanges,
  });

  const { isMounted, styles } = useTransitionStyles(context, {
    duration: 50,
  });

  function handleClose() {
    setIsOpen(false);
  }

  function handelHasDraftChanges(hasDraftChanges: boolean) {
    setHasDraftChanges(hasDraftChanges);
  }

  return (
    <>
      <TableCell ref={cellRef} {...getReferenceProps()} className="cursor-pointer">
        <div className="flex h-full items-center justify-center">
          {nmId} <ChevronDownIcon className="ml-2 text-gray-500" size={14} />
        </div>
      </TableCell>

      <FloatingPortal>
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
      </FloatingPortal>
    </>
  );
}

export default SkuCell;

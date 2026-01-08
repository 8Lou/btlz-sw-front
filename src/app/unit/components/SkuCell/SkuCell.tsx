import TableCell from '@/components/table/TableCell';
import { FloatingFocusManager, FloatingPortal, useTransitionStyles } from '@floating-ui/react';
import clsx from 'clsx';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useMeasure } from '../../hooks/useMeasure';
import { useRowPopover } from '../../hooks/useRowPopover';
import { useTableContext } from '../../hooks/useTableContext';

type Props = {
  nmId: number;
  index: number;
};

/**
 * Component for displaying SKU cell. On click shows expense management table {@link ExpenseAccountingTable}.
 */
function SkuCell({ nmId, index }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const cellRef = useRef<HTMLDivElement | null>(null);

  const { tableRef } = useTableContext();
  const [measureRef, tableRect] = useMeasure({ enabled: isOpen, debounce: 100 });

  const [rowRef, setRowRef] = useState<HTMLElement | null>(null);

  const tableWidth = tableRect?.width || null;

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

  const { getReferenceProps, context, getFloatingProps, refs, floatingStyles, middlewareData } =
    useRowPopover({
      isOpen,
      setIsOpen,
      reference: rowRef,
      tableWidth,
    });

  const { isMounted, styles } = useTransitionStyles(context, {
    duration: 100,
  });

  return (
    <>
      <TableCell ref={cellRef} {...getReferenceProps()} className="cursor-pointer">
        <div className="flex h-full items-center justify-center">{nmId}</div>
      </TableCell>

      <FloatingPortal>
        {isMounted && (
          <FloatingFocusManager context={context} modal={false}>
            {/* TODO: Mock data just for demonstration */}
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
                  'bg-gray-200 p-5 transition-opacity duration-100',
                  middlewareData.hide?.referenceHidden ? 'opacity-0' : 'opacity-100',
                )}
                style={{
                  ...styles,
                }}
              >
                <h2 className="text-6xl pb-3.5">Floating UI Works</h2>
                Floating UI Works Floating UI Works Floating UI Works
              </div>
            </div>
          </FloatingFocusManager>
        )}
      </FloatingPortal>
    </>
  );
}

export default SkuCell;

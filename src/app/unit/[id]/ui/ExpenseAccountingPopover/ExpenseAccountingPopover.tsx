import { useWorkspaceId } from '@/contexts/WorkspaceContext';
import {
  ExpenseAccounting,
  ProductOption,
  useRowPopover,
  useTableContext,
} from '@/features/unit/expense-accounting';
import { useUnitCalcSignal } from '@/features/unit/expense-accounting/socket-processing';
import { useMeasure } from '@/shared/lib/use-measure';
import { FloatingFocusManager, FloatingPortal, useTransitionStyles } from '@floating-ui/react';
import clsx from 'clsx';
import { RefObject, useCallback, useEffect, useState } from 'react';
import useExpenseAccountingStore from '../../model/useExpenseAccountingStore';
import { UnitStatusType } from '@/features/unit/expense-accounting/socket-processing/types';

type Props = {
  nmId: number;
  productOptions: ProductOption[];
  index: number;
  reference: RefObject<HTMLElement | null>;
  onReferenceProps: (
    getReferenceProps: (userProps?: React.HTMLProps<Element>) => React.HTMLProps<Element>,
  ) => void;
};

/**
 * Component for displaying SKU cell. On click shows expense management table {@link ExpenseAccounting}.
 */
function ExpenseAccountingPopover({ reference, nmId, productOptions, onReferenceProps }: Props) {
  const { activeNmId, close } = useExpenseAccountingStore();
  const workspaceId = useWorkspaceId();
  const { statuses, isConnected } = useUnitCalcSignal([workspaceId].filter(Boolean) as number[]);

  const isOpen = activeNmId === nmId;

  const { tableRef } = useTableContext();
  const [measureRef, tableRect] = useMeasure({ enabled: isOpen, debounce: 100 });

  const tableWidth = tableRect?.width ? tableRect.width - 2 : null;

  const [hasDraftChanges, setHasDraftChanges] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (tableRef?.current && measureRef) {
      measureRef(tableRef.current);
    }

    return () => {
      if (measureRef) {
        measureRef(null);
      }
    };
  }, [tableRef, measureRef, isOpen]);

  const handleSetIsOpen = useCallback(
    (nextIsOpen: boolean) => {
      if (!nextIsOpen) {
        close();
      }
    },
    [close],
  );

  const {
    positionY,
    getReferenceProps,
    context,
    getFloatingProps,
    refs,
    floatingStyles,
    middlewareData,
    placement,
  } = useRowPopover({
    isOpen,
    setIsOpen: handleSetIsOpen,
    reference,
    tableWidth,
    hasDraftChanges,
  });

  useEffect(() => {
    onReferenceProps(getReferenceProps);
  }, [onReferenceProps, getReferenceProps]);

  const { isMounted, styles } = useTransitionStyles(context, {
    duration: 50,
  });

  const handleClose = useCallback(() => {
    close();
  }, [close]);

  const handleHasDraftChanges = useCallback((value: boolean) => {
    setHasDraftChanges(value);
  }, []);

  return (
    <FloatingPortal>
      {isMounted && (
        <FloatingFocusManager context={context} modal={true}>
          <div
            ref={refs.setFloating}
            className="z-9999"
            {...getFloatingProps()}
            style={{
              ...floatingStyles,
              transform: `translateX(77px) translateY(${positionY ?? 0}px)`,
            }}
          >
            <div
              className={clsx(
                'h-82 overflow-auto transition-opacity duration-50 border-t border-b border-gray-300',
                'before:content-[""] before:absolute before:inset-0 before:pointer-events-none',
                middlewareData.hide?.referenceHidden ? 'opacity-0' : 'opacity-100',
                placement === 'top-start'
                  ? 'before:shadow-popover-md-top'
                  : 'before:shadow-popover-md',
              )}
              style={styles}
            >
              {workspaceId && (
                <ExpenseAccounting
                  nmId={nmId}
                  workspaceId={workspaceId}
                  productOptions={productOptions}
                  onClose={handleClose}
                  onHasDraftChanges={handleHasDraftChanges}
                  disabled={!isConnected || statuses[nmId]?.status === UnitStatusType.PROCESSING}
                />
              )}
            </div>
          </div>
        </FloatingFocusManager>
      )}
    </FloatingPortal>
  );
}

export default ExpenseAccountingPopover;

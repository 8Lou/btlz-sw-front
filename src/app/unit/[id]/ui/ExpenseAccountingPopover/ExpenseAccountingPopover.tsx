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
import { RefObject, useEffect, useMemo, useState } from 'react';
import useExpenseAccountingStore from '../../model/useExpenseAccounting';

type Props = {
  nmId: number;
  productOptions: ProductOption[];
  index: number;
  reference: RefObject<HTMLElement | null>;
  onReferenceProps: (
    getReferenceProps: (userProps?: React.HTMLProps<Element>) => Record<string, unknown>,
  ) => void;
};

/**
 * Component for displaying SKU cell. On click shows expense management table {@link ExpenseAccounting}.
 */
function ExpenseAccountingPopover({ reference, nmId, productOptions, onReferenceProps }: Props) {
  const { activeNmId, close } = useExpenseAccountingStore();

  const workspaceId = useWorkspaceId();

  const isOpen = useMemo(() => {
    return activeNmId === nmId;
  }, [activeNmId, nmId]);

  const { tableRef } = useTableContext();
  const [measureRef, tableRect] = useMeasure({ enabled: isOpen, debounce: 100 });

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
    reference: reference,
    tableWidth,
    hasDraftChanges,
  });

  useEffect(() => {
    onReferenceProps(getReferenceProps);
  }, [onReferenceProps, getReferenceProps]);

  const { isMounted, styles } = useTransitionStyles(context, {
    duration: 50,
  });

  function handleSetIsOpen() {}

  function handleClose() {
    close();
  }

  function handelHasDraftChanges(hasDraftChanges: boolean) {
    setHasDraftChanges(hasDraftChanges);
  }

  return (
    <>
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

export default ExpenseAccountingPopover;

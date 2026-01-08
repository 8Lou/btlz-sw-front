import {
  autoUpdate,
  flip,
  hide,
  shift,
  size,
  useClick,
  useDismiss,
  useFloating,
  useInteractions,
  useRole,
} from '@floating-ui/react';
import { useEffect, useMemo, useRef } from 'react';

type Props = {
  reference: HTMLElement | null;
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
  tableWidth: number | string | null;
};

export function useRowPopover({
  reference,
  isOpen,
  setIsOpen,
  tableWidth = `calc(100vw - 105px)`,
}: Props) {
  const tableWidthStr = useMemo(() => {
    if (tableWidth === null) return null;
    return typeof tableWidth === 'number' ? `${tableWidth}px` : tableWidth;
  }, [tableWidth]);

  const shouldBeOpen = useMemo(() => isOpen && tableWidthStr !== null, [isOpen, tableWidthStr]);

  const widthRef = useRef(tableWidthStr);
  useEffect(() => {
    widthRef.current = tableWidthStr;
  }, [tableWidthStr]);

  const { refs, floatingStyles, context, middlewareData, update } = useFloating({
    open: shouldBeOpen,
    placement: 'bottom-start',
    strategy: 'fixed',
    onOpenChange: setIsOpen,
    middleware: [
      shift({ padding: 5 }),
      flip(),
      size({
        apply({ elements }) {
          const currentWidth = widthRef.current;
          if (currentWidth) {
            Object.assign(elements.floating.style, {
              width: currentWidth,
              maxWidth: currentWidth,
              minWidth: currentWidth,
            });
          }
        },
      }),
      hide({
        strategy: 'referenceHidden',
        padding: 0,
      }),
    ],
    elements: {
      reference: reference,
    },
    whileElementsMounted: autoUpdate,
  });

  useEffect(() => {
    if (shouldBeOpen && update && tableWidthStr) {
      update();
    }
  }, [tableWidthStr, shouldBeOpen, update]);

  const click = useClick(context);
  const dismiss = useDismiss(context, {
    outsidePress: false,
  });
  const role = useRole(context);

  const { getReferenceProps, getFloatingProps } = useInteractions([click, dismiss, role]);

  return { getReferenceProps, getFloatingProps, refs, floatingStyles, context, middlewareData };
}

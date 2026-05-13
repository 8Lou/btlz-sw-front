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
import { RefObject, useEffect, useMemo, useRef } from 'react';

type Props = {
  reference: RefObject<HTMLElement | null>;
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
  tableWidth: number | string | null;
  hasDraftChanges: boolean;
};

export function useRowPopover({
  reference,
  isOpen,
  setIsOpen,
  tableWidth = `calc(100vw - 105px)`,
  hasDraftChanges,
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

  const {
    x: positionX,
    y: positionY,
    refs,
    floatingStyles,
    context,
    middlewareData,
    update,
    placement,
  } = useFloating({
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
      reference: reference.current,
    },
    whileElementsMounted: autoUpdate,
  });

  useEffect(() => {
    if (shouldBeOpen && update && tableWidthStr) {
      update();
    }
  }, [tableWidthStr, shouldBeOpen, update]);

  const showConfirm = false;

  const click = useClick(context, { keyboardHandlers: false });
  const dismiss = useDismiss(context, {
    enabled: !showConfirm,
    outsidePress: (event) => {
      if (hasDraftChanges) {
        event.preventDefault();

        return confirm('Есть не сохраненные изменения. Вы уверены, что хотите закрыть?');
      }

      return true;
    },
  });
  const role = useRole(context);

  const { getReferenceProps, getFloatingProps } = useInteractions([click, dismiss, role]);

  return {
    getReferenceProps,
    getFloatingProps,
    refs,
    floatingStyles,
    context,
    middlewareData,
    placement,
    positionX,
    positionY,
  };
}

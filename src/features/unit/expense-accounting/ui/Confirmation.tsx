import {
  useClick,
  useDismiss,
  useFloating,
  useInteractions,
  useRole,
  autoUpdate,
  flip,
  hide,
  offset,
  Placement,
  shift,
} from '@floating-ui/react';
import clsx from 'clsx';
import React, { ReactNode, useCallback, useEffect, useState } from 'react';

export interface ConfirmationProps {
  /** The element that triggers the confirmation popover */
  children: React.ReactNode;
  /** Title shown in the confirmation popover */
  title?: string;
  /** Message shown in the confirmation popover */
  message?: string;
  /** Text for the confirm button */
  confirmText?: string | ReactNode;
  /** Text for the cancel button */
  cancelText?: string | ReactNode;
  /** Callback when user confirms */
  onConfirm?: () => void;
  /** Callback when user cancels */
  onCancel?: () => void;
  /** Optional custom className for styling */
  className?: string;
  /** Placement of the popover relative to the trigger */
  placement?: Placement;
  /** Whether the popover is open by default */
  defaultOpen?: boolean;
}

export default function Confirmation({
  children,
  title = 'Are you sure?',
  message,
  confirmText = "Yes, I'm sure",
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  className = '',
  placement = 'bottom',
  defaultOpen = false,
}: ConfirmationProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const { refs, floatingStyles, context, middlewareData } = useFloating({
    open: isOpen,
    onOpenChange: setIsOpen,
    placement,
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(8),
      flip(),
      shift({ padding: 8 }),
      hide({
        strategy: 'referenceHidden',
        padding: 4,
      }),
    ],
    strategy: 'fixed',
  });

  const click = useClick(context);
  const dismiss = useDismiss(context);
  const role = useRole(context);

  const { getReferenceProps, getFloatingProps } = useInteractions([click, dismiss, role]);

  const handleConfirm = () => {
    onConfirm?.();
    setIsOpen(false);
  };

  const handleCancel = useCallback(() => {
    onCancel?.();
    setIsOpen(false);
  }, [onCancel]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        handleCancel();
      }
    };

    document.addEventListener('keydown', handleEscape);

    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onCancel, handleCancel]);

  return (
    <>
      <div
        ref={refs.setReference}
        {...getReferenceProps()}
        className={`inline-block ${className}`}
        role="button"
        tabIndex={0}
        data-testid="confirmation-trigger"
      >
        {children}
      </div>

      {isOpen && (
        <div
          ref={refs.setFloating}
          style={floatingStyles}
          {...getFloatingProps()}
          className={clsx(
            'z-100 rounded-2xl bg-white shadow-lg border border-gray-200 overflow-hidden select-none',
            { invisible: middlewareData.hide?.referenceHidden },
          )}
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirmation-title"
          data-testid="confirmation-dialog"
        >
          <h3
            id="confirmation-title"
            className="text-sm pt-4 pb-3 mb-3 border-b-2 border-gray-100 text-gray-600 pl-6 pr-12 text-nowrap font-medium select-none"
            data-testid="confirmation-title"
          >
            {title}
          </h3>

          {message && (
            <p className="text-md text-gray-800 mb-4" data-testid="confirmation-message">
              {message}
            </p>
          )}

          <ul className="text-md text-body font-medium" aria-labelledby="dropdown-states-button">
            <li>
              <button
                type="button"
                onClick={handleConfirm}
                className="inline-flex items-center text-danger-active w-full py-3 px-6 text-nowrap transition-colors bg-danger-clarity hover:bg-danger-light select-none cursor-pointer"
                data-testid="confirmation-confirm-btn"
              >
                {confirmText}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={handleCancel}
                className="inline-flex items-center w-full py-3 px-6 text-nowrap transition-colors hover:bg-gray-200 select-none cursor-pointer"
                data-testid="confirmation-cancel-btn"
              >
                {cancelText}
              </button>
            </li>
          </ul>
        </div>
      )}
    </>
  );
}

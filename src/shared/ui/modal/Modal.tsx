'use client';

import React, { CSSProperties, useEffect } from 'react';
import clsx from 'clsx';
import { LucideX } from '@/icons';
import styles from './Modal.module.scss';

interface ModalProps {
  isOpen: boolean;
  onClose?: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  forceStyles?: CSSProperties;
  className?: string;
  additionalButtonsTop?: React.ReactNode;
  contentClassName?: string;
  closeOnOverlayClick?: boolean;
  xVisible?: boolean;
  customWidth?: string | number;
}

//TODO need refactor this component or chose library for modal
const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  forceStyles,
  className,
  contentClassName,
  additionalButtonsTop,
  closeOnOverlayClick = false,
  xVisible = false,
  customWidth,
}: ModalProps) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen && onClose) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const getSizeClass = () => {
    switch (size) {
      case 'sm':
        return styles.sizeSm;
      case 'md':
        return styles.sizeMd;
      case 'lg':
        return styles.sizeLg;
      case 'xl':
        return styles.sizeXl;
      case 'full':
        return styles.sizeFull;
      default:
        return styles.sizeMd;
    }
  };

  return (
    <div
      className={styles.overlay}
      onMouseDown={(e) => {
        if (!closeOnOverlayClick || !onClose) return;

        if (e.target !== e.currentTarget) return;

        onClose();
      }}
    >
      <div
        style={{
          ...forceStyles,
          ...(customWidth && {
            width: typeof customWidth === 'number' ? `${customWidth}px` : customWidth,
            maxWidth: typeof customWidth === 'number' ? `${customWidth}px` : customWidth,
          }),
        }}
        className={clsx(styles.modal, getSizeClass(), className)}
      >
        {title && (
          <div className={styles.header}>
            {title && <h2 className={styles.title}>{title}</h2>}
            {additionalButtonsTop && additionalButtonsTop}
            {xVisible && (
              <button onClick={onClose} className={styles.closeButton} aria-label="Закрыть">
                <LucideX size={24} />
              </button>
            )}
          </div>
        )}
        <div className={contentClassName}>{children}</div>
      </div>
    </div>
  );
};

export default Modal;

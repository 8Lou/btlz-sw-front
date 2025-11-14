'use client';

import React, { CSSProperties, useEffect } from 'react';
import { X } from 'lucide-react';
import styles from './Modal.module.scss';

interface ModalProps {
  isOpen: boolean;
  onClose?: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  forceStyles?: CSSProperties;
  additionalHeader?: React.ReactNode;
  additionalButtonsTop?: React.ReactNode;
  contentClassName?: string;
}

const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  forceStyles,
  contentClassName,
  additionalButtonsTop,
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
    <div className={styles.overlay}>
      <div style={forceStyles || {}} className={`${styles.modal} ${getSizeClass()}`}>
        {title && (
          <div className={styles.header}>
            {title && <h2 className={styles.title}>{title}</h2>}
            {onClose && (
              <button onClick={onClose} className={styles.closeButton} aria-label="Закрыть">
                <X size={24} />
              </button>
            )}
            {additionalButtonsTop && additionalButtonsTop}
          </div>
        )}
        <div className={contentClassName}>{children}</div>
      </div>
    </div>
  );
};

export default Modal;

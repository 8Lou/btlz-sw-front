'use client';

import React, { useState, useRef, useEffect, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import styles from './Popover.module.scss';

interface PopoverProps {
  children: ReactNode;
  content: ReactNode;
  isOpen: boolean;
  onClose: () => void;
  position?: 'top' | 'bottom' | 'left' | 'right';
  offset?: number;
  align?: 'start' | 'center' | 'end';
  offsetX?: number;
  offsetY?: number;
  className?: string;
  triggerClassName?: string;
  customTop?: number;
  customLeft?: number;
}

export default function Popover({
  children,
  content,
  isOpen,
  onClose,
  position = 'bottom',
  offset = 8,
  align = 'start',
  offsetX = 0,
  offsetY = 0,
  className = '',
  triggerClassName = '',
  customLeft = 0,
  customTop = 0,
}: PopoverProps) {
  const [popoverPosition, setPopoverPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && triggerRef.current) {
      const triggerRect = triggerRef.current.getBoundingClientRect();
      const popoverRect = popoverRef.current?.getBoundingClientRect();
      const popoverWidth = popoverRect?.width || 0;
      const popoverHeight = popoverRect?.height || 0;

      let top = 0;
      let left = 0;

      switch (position) {
        case 'bottom':
          top = triggerRect.bottom + offset;

          if (align === 'center') {
            left = triggerRect.left + triggerRect.width / 2 - popoverWidth / 2;
          } else if (align === 'end') {
            left = triggerRect.right - popoverWidth;
          } else {
            left = triggerRect.left;
          }

          break;
        case 'top':
          top = triggerRect.top - popoverHeight - offset;

          if (align === 'center') {
            left = triggerRect.left + triggerRect.width / 2 - popoverWidth / 2;
          } else if (align === 'end') {
            left = triggerRect.right - popoverWidth;
          } else {
            left = triggerRect.left;
          }

          break;
        case 'right':
          left = triggerRect.right + offset;

          if (align === 'center') {
            top = triggerRect.top + triggerRect.height / 2 - popoverHeight / 2;
          } else if (align === 'end') {
            top = triggerRect.bottom - popoverHeight;
          } else {
            top = triggerRect.top;
          }

          break;
        case 'left':
          left = triggerRect.left - popoverWidth - offset;

          if (align === 'center') {
            top = triggerRect.top + triggerRect.height / 2 - popoverHeight / 2;
          } else if (align === 'end') {
            top = triggerRect.bottom - popoverHeight;
          } else {
            top = triggerRect.top;
          }

          break;
      }

      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      left = left + offsetX - customLeft;
      top = top + offsetY - customTop;

      if (left + popoverWidth > viewportWidth) {
        left = viewportWidth - popoverWidth - 16;
      }

      if (top + popoverHeight > viewportHeight) {
        top = viewportHeight - popoverHeight - 16;
      }

      if (left < 0) left = 16;

      if (top < 0) top = 16;

      setPopoverPosition({ top, left });
    }
  }, [isOpen, position, offset, align, offsetX, offsetY, customLeft, customTop]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isOpen &&
        triggerRef.current &&
        popoverRef.current &&
        !triggerRef.current.contains(event.target as Node) &&
        !popoverRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handleScroll = (event: Event) => {
      const target = event.target as Node | null;

      if (popoverRef.current && target && popoverRef.current.contains(target)) {
        return;
      }

      onClose();
    };

    window.addEventListener('scroll', handleScroll, true);

    return () => {
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [isOpen, onClose]);

  const popoverContent = isOpen ? (
    <div
      ref={popoverRef}
      className={`${styles.popover} ${className}`}
      style={{
        top: popoverPosition.top,
        left: popoverPosition.left,
      }}
    >
      {content}
    </div>
  ) : null;

  return (
    <>
      <div ref={triggerRef} className={triggerClassName}>
        {children}
      </div>
      {typeof window !== 'undefined' && createPortal(popoverContent, document.body)}
    </>
  );
}

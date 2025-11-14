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
  className = '',
  triggerClassName = '',
  customLeft = 0,
  customTop = 0
}: PopoverProps) {
  const [popoverPosition, setPopoverPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && triggerRef.current) {
      const triggerRect = triggerRef.current.getBoundingClientRect();
      const popoverRect = popoverRef.current?.getBoundingClientRect();

      let top = 0;
      let left = 0;

      switch (position) {
        case 'bottom':
          top = triggerRect.bottom + offset - customTop;
          left = triggerRect.left - customLeft;
          break;
        case 'top':
          top = triggerRect.top - (popoverRect?.height || 0) - offset;
          left = triggerRect.left;
          break;
        case 'right':
          top = triggerRect.top;
          left = triggerRect.right + offset;
          break;
        case 'left':
          top = triggerRect.top;
          left = triggerRect.left - (popoverRect?.width || 0) - offset;
          break;
      }

      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      if (left + (popoverRect?.width || 0) > viewportWidth) {
        left = viewportWidth - (popoverRect?.width || 0) - 16;
      }

      if (top + (popoverRect?.height || 0) > viewportHeight) {
        top = viewportHeight - (popoverRect?.height || 0) - 16;
      }

      if (left < 0) left = 16;
      if (top < 0) top = 16;

      setPopoverPosition({ top, left });
    }
  }, [isOpen, position, offset]);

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

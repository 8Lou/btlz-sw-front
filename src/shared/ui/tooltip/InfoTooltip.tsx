'use client';

import React, { useEffect, useRef, useState, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import styles from './InfoTooltip.module.scss';

interface InfoTooltipProps {
  text: string;
  children: ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
}

const InfoTooltip = ({ text, children, position = 'bottom', className = '' }: InfoTooltipProps) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (showTooltip && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      let top = 0;
      let left = rect.left + rect.width / 2;

      switch (position) {
        case 'top':
          top = rect.top - 8;
          break;
        case 'bottom':
          top = rect.bottom + 8;
          break;
        case 'left':
          top = rect.top + rect.height / 2;
          left = rect.left - 8;
          break;
        case 'right':
          top = rect.top + rect.height / 2;
          left = rect.right + 8;
          break;
      }

      setTooltipPosition({ top, left });
    }
  }, [showTooltip, position]);

  const positionClass = styles[position] || styles.bottom;

  return (
    <div
      ref={triggerRef}
      className={styles.container}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      {children}
      {showTooltip && typeof window !== 'undefined' && createPortal(
        <div
          className={`${styles.tooltip} ${positionClass} ${className}`}
          style={{ top: `${tooltipPosition.top}px`, left: `${tooltipPosition.left}px` }}
        >
          {position === 'top' && <div className={styles.arrowTop}></div>}
          {position === 'bottom' && <div className={styles.arrowBottom}></div>}
          {position === 'left' && <div className={styles.arrowLeft}></div>}
          {position === 'right' && <div className={styles.arrowRight}></div>}
          <div>{text}</div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default InfoTooltip;
'use client';

import React, { useEffect, useRef, useState, ReactNode, CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import styles from './InfoTooltip.module.scss';

export interface InfoTooltipProps {
  text: string | ReactNode;
  children: ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  height?: number;
  backgroundColor?: string;
  persistentlyVisible?: boolean;
  textWrap?: boolean;
  parentClassName?: string;
  className?: string;
  contentClassName?: string;
  delay?: number;
  indicator?: boolean;
  enabled?: boolean;
  hasShadow?: boolean;
  clickable?: boolean;
  stayVisibleOnClick?: boolean;
}

const InfoTooltip = ({
  text,
  children,
  position = 'bottom',
  parentClassName = '',
  className = '',
  contentClassName = '',
  persistentlyVisible = false,
  height,
  backgroundColor,
  textWrap = false,
  delay = 1000,
  indicator = false,
  enabled = true,
  hasShadow = true,
  clickable = false,
  stayVisibleOnClick = false,
}: InfoTooltipProps) => {
  const [showTooltip, setShowTooltip] = useState(persistentlyVisible ?? false);
  const [tooltipPosition, setTooltipPosition] = useState<{ top: number; left: number } | null>(
    null,
  );
  const triggerRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleTooltipMouseEnter = () => {
    if (clickable) {
      setShowTooltip(true);
    }
  };

  const handleTooltipMouseLeave = () => {
    if (persistentlyVisible || !clickable) {
      return;
    }
    setShowTooltip(false);
  };

  const handleTooltipClick = () => {
    if (!clickable) return;

    if (!stayVisibleOnClick) {
      setShowTooltip(false);
    }
  };

  const handleMouseEnter = (event: React.MouseEvent<HTMLDivElement>) => {
    const target = event.target;
    if (target instanceof Element) {
      const blocker = target.closest('[data-stop-parent-tooltip]');
      const currentTarget = event.currentTarget;

      if (
        blocker instanceof Element &&
        currentTarget.contains(blocker) &&
        !blocker.contains(currentTarget)
      ) {
        return;
      }
    }

    timeoutRef.current = setTimeout(() => {
      setShowTooltip(true);
    }, delay);
  };

  const handleMouseLeave = () => {
    if (persistentlyVisible) {
      return;
    }

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (!clickable) {
      setShowTooltip(false);
    }
  };

  const updateTooltipPosition = React.useCallback(() => {
    if (!showTooltip || !triggerRef.current) return;

    const rect = triggerRef.current.getBoundingClientRect();
    let top = 0;
    let left = rect.left + rect.width / 2;

    switch (position) {
      case 'top':
        top = rect.top - 8;
        if (top < 10) {
          top = rect.bottom + 8;
        }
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
  }, [showTooltip, position]);

  useEffect(() => {
    updateTooltipPosition();
  }, [updateTooltipPosition]);

  // tracking changes only for persistentlyVisible:
  useEffect(() => {
    if (!persistentlyVisible || !showTooltip) return;

    const handleUpdate = () => updateTooltipPosition();

    window.addEventListener('sidebarToggle', handleUpdate);
    window.addEventListener('resize', handleUpdate);

    const resizeObserver = new ResizeObserver(handleUpdate);
    if (triggerRef.current) {
      resizeObserver.observe(triggerRef.current);
      if (triggerRef.current.parentElement) {
        resizeObserver.observe(triggerRef.current.parentElement);
      }
    }

    return () => {
      window.removeEventListener('sidebarToggle', handleUpdate);
      window.removeEventListener('resize', handleUpdate);
      resizeObserver.disconnect();
    };
  }, [persistentlyVisible, showTooltip, updateTooltipPosition]);

  const positionClass = styles[position] || styles.bottom;

  const arrowStyle = backgroundColor
    ? ({ '--arrow-color': backgroundColor } as React.CSSProperties)
    : {};

  const style: CSSProperties = tooltipPosition
    ? {
        top: `${tooltipPosition.top}px`,
        left: `${tooltipPosition.left}px`,
        backgroundColor: backgroundColor || undefined,
        height: height ? `${height}px` : undefined,
      }
    : { display: 'none' };

  return (
    <div
      ref={triggerRef}
      className={clsx(
        styles.container,
        // По умолчанию курсор-вопрос — единый сигнал «здесь есть подсказка».
        // Интерактивные потомки (кнопки/инпуты) перебивают через cursor: pointer на себе.
        'cursor-help',
        parentClassName,
        indicator && 'has-tooltip-indicator',
      )}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
      {showTooltip &&
        enabled &&
        typeof window !== 'undefined' &&
        createPortal(
          <div
            ref={tooltipRef}
            className={clsx(
              styles.tooltip,
              positionClass,
              !hasShadow && styles.noShadow,
              className,
            )}
            style={style}
            onMouseEnter={handleTooltipMouseEnter}
            onMouseLeave={handleTooltipMouseLeave}
            onClick={handleTooltipClick}
          >
            {position === 'top' && <div className={styles.arrowTop} style={arrowStyle}></div>}
            {position === 'bottom' && <div className={styles.arrowBottom} style={arrowStyle}></div>}
            {position === 'left' && <div className={styles.arrowLeft} style={arrowStyle}></div>}
            {position === 'right' && <div className={styles.arrowRight} style={arrowStyle}></div>}
            <div
              className={clsx(
                textWrap ? 'whitespace-pre-line' : 'whitespace-nowrap',
                'break-words',
                contentClassName,
              )}
            >
              {text}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default InfoTooltip;

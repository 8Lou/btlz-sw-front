import React, { useRef, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import styles from './BlackTooltip.module.scss';

interface BlackTooltipProps {
  children: React.ReactNode;
  tooltipText: string;
  className?: string;
  top?: string | number;
  left?: string | number;
  right?: string | number;
  bottom?: string | number;
}

const BlackTooltip = ({
  children,
  tooltipText,
  className = '',
  top = '-40px',
  left = '50%',
}: BlackTooltipProps) => {
  const triggerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [isVisible, setIsVisible] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    const updatePosition = () => {
      if (triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;

        let tooltipTop = rect.top + scrollTop;
        let tooltipLeft = rect.left + scrollLeft;

        if (typeof top === 'number') {
          tooltipTop += top;
        } else if (typeof top === 'string') {
          tooltipTop += parseFloat(top);
        }

        if (typeof left === 'number') {
          tooltipLeft += left;
        } else if (typeof left === 'string') {
          if (left === '50%') {
            tooltipLeft += rect.width / 2;
          } else {
            tooltipLeft += parseFloat(left);
          }
        }

        setPosition({ top: tooltipTop, left: tooltipLeft });
      }
    };

    updatePosition();

    const handleResize = () => updatePosition();
    const handleScroll = () => updatePosition();

    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [top, left]);

  const tooltipStyle: React.CSSProperties = {
    position: 'absolute',
    top: position.top,
    left: position.left,
    transform: left === '50%' ? 'translateX(-50%)' : 'none',
    zIndex: 9999,
    background: 'var(--color-gray-900)',
    color: 'var(--color-text-white)',
    padding: '4px 8px',
    borderRadius: '6px',
    display: 'inline-flex',
    alignItems: 'center',
    opacity: isVisible ? 1 : 0,
    visibility: isVisible ? 'visible' : 'hidden',
    transition: 'opacity 0.2s ease, visibility 0.2s ease',
    pointerEvents: 'none',
    fontSize: '12px',
  };

  const tooltipContent = isVisible && isMounted && (
    <div className={`${styles.tooltip} ${className}`} style={tooltipStyle}>
      <div className={styles.arrow}>
        <svg
          width="6"
          height="12"
          viewBox="0 0 6 12"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M7.15493e-08 6L6 7.15493e-08L6 12L7.15493e-08 6Z" fill="var(--color-gray-900)" />
        </svg>
      </div>
      <div className={styles.content}>{tooltipText}</div>
    </div>
  );

  return (
    <>
      <span
        ref={triggerRef}
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
        style={{ display: 'inline' }}
      >
        {children}
      </span>
      {isMounted &&
        typeof window !== 'undefined' &&
        tooltipContent &&
        createPortal(tooltipContent, document.body)}
    </>
  );
};

export default BlackTooltip;

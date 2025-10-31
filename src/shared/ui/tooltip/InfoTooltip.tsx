'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import QuestionIcon from '../../../../public/images/icons/QuestionIcon';

interface InfoTooltipProps {
  text: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
}

const InfoTooltip = ({ text, position = 'bottom', className = '' }: InfoTooltipProps) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const iconRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (showTooltip && iconRef.current) {
      const rect = iconRef.current.getBoundingClientRect();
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

  const getTransformClass = () => {
    switch (position) {
      case 'top':
        return '-translate-x-1/2 -translate-y-full';
      case 'bottom':
        return '-translate-x-1/2';
      case 'left':
        return '-translate-x-full -translate-y-1/2';
      case 'right':
        return '-translate-y-1/2';
      default:
        return '-translate-x-1/2';
    }
  };

  return (
    <div
      ref={iconRef}
      className="relative inline-flex items-center"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <QuestionIcon color={showTooltip ? '#78829D' : '#CCCED2'} className="cursor-pointer" />
      {showTooltip &&
        typeof window !== 'undefined' &&
        createPortal(
          <div
            className={`fixed w-fit p-3 bg-white rounded-lg shadow-lg z-[9999] ${getTransformClass()} ${className}`}
            style={{ top: `${tooltipPosition.top}px`, left: `${tooltipPosition.left}px` }}
          >
            {position === 'top' ? (
              <div
                style={{
                  position: 'absolute',
                  top: `100%`,
                  left: `50%`,
                  marginLeft: `-6px`,
                }}
                className="w-0 h-0 border-l-[6px] border-r-[6px] border-t-[6px] border-l-transparent border-r-transparent border-t-black"
              ></div>
            ) : (
              ''
            )}
            <div className="text-xs font-normal text-[#252F4A] whitespace-nowrap">{text}</div>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default InfoTooltip;

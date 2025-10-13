'use client';

import React, { useState, useRef, useEffect, useImperativeHandle, forwardRef } from 'react';
import styles from './customScrollbar.module.scss';

interface CustomScrollbarProps {
  onScroll: (position: number) => void;
}

export interface CustomScrollbarHandle {
  updatePosition: (position: number, max: number) => void;
}

const CustomScrollbar = forwardRef<CustomScrollbarHandle, CustomScrollbarProps>(({ 
  onScroll,
}, ref) => {
  const [isDragging, setIsDragging] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const maxScrollRef = useRef(0);

  const trackWidth = 498;
  const thumbWidth = 153;

  useImperativeHandle(ref, () => ({
    updatePosition: (position: number, max: number) => {
      maxScrollRef.current = max;
      const thumbLeft = max > 0 ? ((position / max) * (trackWidth - thumbWidth)) : 0;
      if (thumbRef.current) {
        thumbRef.current.style.transform = `translateX(${thumbLeft}px)`;
      }
    }
  }));

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !trackRef.current) return;

      const rect = trackRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.min(e.clientX - rect.left, trackWidth - thumbWidth));
      const newScrollPosition = (x / (trackWidth - thumbWidth)) * maxScrollRef.current;
      
      onScroll(newScrollPosition);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, onScroll, trackWidth, thumbWidth]);

  const handleTrackClick = (e: React.MouseEvent) => {
    if (!trackRef.current) return;
    
    const rect = trackRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left - thumbWidth / 2, trackWidth - thumbWidth));
    const newScrollPosition = (x / (trackWidth - thumbWidth)) * maxScrollRef.current;
    
    onScroll(newScrollPosition);
  };

  return (
    <div className={styles.wrapper}>
      <div
        ref={trackRef}
        onClick={handleTrackClick}
        className={styles.track}
      >
        <div
          ref={thumbRef}
          onMouseDown={handleMouseDown}
          className={`${styles.thumb} ${isDragging ? styles.dragging : ''}`}
          style={{
            cursor: isDragging ? 'grabbing' : 'grab',
            willChange: 'transform'
          }}
        />
      </div>
    </div>
  );
});

CustomScrollbar.displayName = 'CustomScrollbar';

export default CustomScrollbar;


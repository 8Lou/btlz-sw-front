'use client';

import React, { useState, useRef, useEffect, useImperativeHandle, forwardRef } from 'react';
import styles from './customScrollbar.module.scss';

interface CustomScrollbarProps {
  onScroll: (position: number) => void;
}

export interface CustomScrollbarHandle {
  updatePosition: (position: number, max: number) => void;
}

const CustomScrollbar = forwardRef<CustomScrollbarHandle, CustomScrollbarProps>(
  ({ onScroll }, ref) => {
    const [isDragging, setIsDragging] = useState(false);
    const [, setIsHovered] = useState(false);
    const trackRef = useRef<HTMLDivElement>(null);
    const thumbRef = useRef<HTMLDivElement>(null);
    const maxScrollRef = useRef(0);

    const trackWidth = 498;
    const thumbWidth = 153;

    useImperativeHandle(ref, () => ({
      updatePosition: (position: number, max: number) => {
        maxScrollRef.current = max;
        const thumbLeft = max > 0 ? (position / max) * (trackWidth - thumbWidth) : 0;

        if (thumbRef.current) {
          thumbRef.current.style.transform = `translateX(${thumbLeft}px)`;
        }
      },
    }));

    const handleMouseDown = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(true);
    };

    const handleMouseEnter = () => {
      setIsHovered(true);
    };

    const handleMouseLeave = () => {
      setIsHovered(false);
    };

    useEffect(() => {
      const handleMouseMove = (e: MouseEvent) => {
        if (!isDragging || !trackRef.current) return;

        e.preventDefault();
        const rect = trackRef.current.getBoundingClientRect();
        const x = Math.max(0, Math.min(e.clientX - rect.left, trackWidth - thumbWidth));

        if (maxScrollRef.current <= 0) {
          return;
        }

        const newScrollPosition = (x / (trackWidth - thumbWidth)) * maxScrollRef.current;

        onScroll(newScrollPosition);
      };

      const handleMouseUp = (e: MouseEvent) => {
        e.preventDefault();
        setIsDragging(false);
      };

      if (isDragging) {
        document.addEventListener('mousemove', handleMouseMove, { passive: false });
        document.addEventListener('mouseup', handleMouseUp, { passive: false });
        document.body.style.userSelect = 'none';
        document.body.style.cursor = 'grabbing';
      }

      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
        document.body.style.userSelect = '';
        document.body.style.cursor = '';
      };
    }, [isDragging, onScroll, trackWidth, thumbWidth]);

    const handleTrackClick = (e: React.MouseEvent) => {
      if (!trackRef.current || isDragging) return;

      e.preventDefault();
      e.stopPropagation();

      if (maxScrollRef.current <= 0) {
        return;
      }

      const rect = trackRef.current.getBoundingClientRect();
      const x = Math.max(
        0,
        Math.min(e.clientX - rect.left - thumbWidth / 2, trackWidth - thumbWidth),
      );
      const newScrollPosition = (x / (trackWidth - thumbWidth)) * maxScrollRef.current;

      onScroll(newScrollPosition);
    };

    return (
      <div className={styles.wrapper}>
        <div
          ref={trackRef}
          onClick={handleTrackClick}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className={styles.track}
        >
          <div
            ref={thumbRef}
            onMouseDown={handleMouseDown}
            className={`${styles.thumb} ${isDragging ? styles.dragging : ''}`}
            style={{
              cursor: isDragging ? 'grabbing' : 'grab',
              willChange: 'transform',
            }}
          />
        </div>
      </div>
    );
  },
);

CustomScrollbar.displayName = 'CustomScrollbar';

export default CustomScrollbar;

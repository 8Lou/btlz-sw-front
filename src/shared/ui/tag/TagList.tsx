'use client';

import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import Tag from './Tag';
import styles from './tagList.module.scss';
import { createPortal } from 'react-dom';

interface TagListProps {
  tags: string[];
  maxWidth?: number;
  className?: string;
}

export default function TagList({ tags, maxWidth = 152, className = '' }: TagListProps) {
  const [visibleCount, setVisibleCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });

  const containerRef = useRef<HTMLDivElement>(null);
  const hiddenSizerRef = useRef<HTMLDivElement>(null);
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!hiddenSizerRef.current || tags.length === 0) {
      setVisibleCount(tags.length);
      return;
    }

    const sizer = hiddenSizerRef.current;
    const tagElements = Array.from(sizer.children) as HTMLElement[];
    const moreButtonWidth = 48;
    let totalWidth = 0;
    let count = 0;

    for (let i = 0; i < tagElements.length; i++) {
      const tagWidth = tagElements[i].offsetWidth + 8;

      if (totalWidth + tagWidth + (count > 0 ? moreButtonWidth : 0) > maxWidth) {
        break;
      }

      totalWidth += tagWidth;
      count++;
    }

    setVisibleCount(count);
  }, [tags, maxWidth]);

  useLayoutEffect(() => {
    if (!showDropdown || !moreButtonRef.current) return;

    const button = moreButtonRef.current;
    const rect = button.getBoundingClientRect();
    setDropdownPosition({
      top: rect.bottom + window.scrollY + 4,
      left: rect.left + window.scrollX,
    });
  }, [showDropdown]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        moreButtonRef.current &&
        !moreButtonRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };

    if (showDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDropdown]);

  const hiddenCount = tags.length - visibleCount;
  const hasHidden = hiddenCount > 0;

  useEffect(() => {
    if (!showDropdown) return;
    const handleScroll = () => {
      setShowDropdown(false);
    };
    window.addEventListener('scroll', handleScroll, { capture: true });
    return () => {
      window.removeEventListener('scroll', handleScroll, { capture: true });
    };
  }, [showDropdown]);

  return (
    <div className={`${styles.container} ${className}`}>
      <div ref={containerRef} className={styles.tagWrapper}>
        {tags.slice(0, visibleCount).map((tag, index) => (
          <Tag key={index} label={tag} />
        ))}

        {hasHidden && (
          <div className={styles.dropdownContainer}>
            <button
              ref={moreButtonRef}
              className={styles.moreButton}
              onClick={() => setShowDropdown((prev) => !prev)}
              aria-label={`Показать ещё ${hiddenCount} тегов`}
            >
              +{hiddenCount}
            </button>
          </div>
        )}
      </div>

      <div
        ref={hiddenSizerRef}
        style={{
          position: 'absolute',
          left: -9999,
          top: -9999,
          display: 'flex',
          gap: '8px',
          visibility: 'hidden',
          pointerEvents: 'none',
          whiteSpace: 'nowrap',
        }}
      >
        {tags.map((tag, index) => (
          <Tag key={index} label={tag} />
        ))}
      </div>

      {showDropdown &&
        hasHidden &&
        typeof window !== 'undefined' &&
        createPortal(
          <div
            ref={dropdownRef}
            className={styles.dropdown}
            style={{
              top: `${dropdownPosition.top}px`,
              left: `${dropdownPosition.left}px`,
            }}
          >
            {tags.slice(visibleCount).map((tag, index) => (
              <div key={index} className={styles.dropdownItem}>
                <Tag label={tag} />
              </div>
            ))}
          </div>,
          document.body
        )}
    </div>
  );
}
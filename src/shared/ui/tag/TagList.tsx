'use client';

import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import Tag from './Tag';
import styles from './tagList.module.scss';
import { createPortal } from 'react-dom';
import { Tag as TagType } from '@/app/rnp/types';

interface TagListProps {
  tags: TagType[] | string[];
  maxWidth?: number;
  className?: string;
}

// TODO: remove this function after backend will return tags as array of objects
function normalizeTags(tags: TagType[] | string[]): TagType[] {
  if (tags.length === 0) return [];
  const [first] = tags;
  if (typeof first === 'string') {
    return (tags as string[]).map((name, index) => ({ id: index, name }));
  }
  return tags as TagType[];
}

export default function TagList({ tags: tagsProp, maxWidth = 152, className = '' }: TagListProps) {
  const tags = React.useMemo(() => normalizeTags(tagsProp), [tagsProp]);
  const [visibleCount, setVisibleCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
  const [containerWidth, setContainerWidth] = useState(maxWidth);

  const containerRef = useRef<HTMLDivElement>(null);
  const hiddenSizerRef = useRef<HTMLDivElement>(null);
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const newWidth = entry.contentRect.width;
        setContainerWidth((prevWidth) => {
          if (prevWidth !== newWidth) {
            return newWidth;
          }
          return prevWidth;
        });
      }
    });

    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  useLayoutEffect(() => {
    if (!hiddenSizerRef.current || tags.length === 0) {
      setVisibleCount(tags.length);
      return;
    }

    const sizer = hiddenSizerRef.current;
    const tagElements = Array.from(sizer.children) as HTMLElement[];
    if (tagElements.length === 0) {
      setVisibleCount(tags.length);
      return;
    }

    const moreButtonWidth = 32;
    const tagHeight = tagElements[0].offsetHeight;
    const gap = parseFloat(getComputedStyle(sizer).gap || '0');
    const maxHeight = tagHeight * 2 + gap;
    
    const actualWidth = containerWidth || maxWidth;
    sizer.style.width = `${actualWidth}px`;
    
    const availableWidth = actualWidth - moreButtonWidth;
    
    let count = 0;
    let currentRowTop = -1;
    
    for (let i = 0; i < tagElements.length; i++) {
      const tag = tagElements[i];
      const tagTop = tag.offsetTop;
      const tagBottom = tagTop + tag.offsetHeight;
      const tagRight = tag.offsetLeft + tag.offsetWidth;
      
      if (tagBottom > maxHeight) {
        break;
      }
      
      const isNewRow = count > 0 && tagTop !== currentRowTop;
      const exceedsWidth = tagRight > availableWidth;
      
      if (isNewRow) {
        currentRowTop = tagTop;
      } else if (count === 0) {
        currentRowTop = tagTop;
      }
      
      if (exceedsWidth) {
        const nextRowBottom = tagBottom + gap + tagHeight;
        if (nextRowBottom > maxHeight) {
          break;
        }
      }
      
      count++;
    }

    setVisibleCount(count);
  }, [tags, maxWidth, containerWidth]);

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
        {tags.slice(0, visibleCount).map((tag) => (
          <Tag key={tag.id} label={tag.name} />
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
          flexWrap: 'wrap',
          gap: '4px',
          visibility: 'hidden',
          pointerEvents: 'none',
        }}
      >
        {tags.map((tag) => (
          <Tag key={tag.id} label={tag.name} />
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
            {tags.slice(visibleCount).map((tag) => (
              <div key={tag.id} className={styles.dropdownItem}>
                <Tag label={tag.name} />
              </div>
            ))}
          </div>,
          document.body
        )}
    </div>
  );
}
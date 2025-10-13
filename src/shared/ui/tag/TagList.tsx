import React, { useState, useRef, useEffect } from 'react';
import Tag from './Tag';
import styles from './tagList.module.scss';

interface TagListProps {
  tags: string[];
  maxWidth?: number;
  className?: string;
}

export default function TagList({ tags, maxWidth, className = '' }: TagListProps) {
  const [visibleCount, setVisibleCount] = useState(tags.length);
  const [showDropdown, setShowDropdown] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || !maxWidth) return;

    const container = containerRef.current;
    const tagElements = Array.from(container.children) as HTMLElement[];
    let totalWidth = 0;
    let count = 0;

    const moreButtonWidth = 40;

    for (let i = 0; i < tagElements.length; i++) {
      const tagWidth = tagElements[i].offsetWidth + 4;
      
      if (totalWidth + tagWidth + moreButtonWidth > maxWidth && i < tagElements.length - 1) {
        break;
      }
      
      totalWidth += tagWidth;
      count++;
    }

    if (count < tags.length) {
      setVisibleCount(count);
    }
  }, [tags, maxWidth]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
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

  return (
    <div className={`${styles.container} ${className}`}>
      <div ref={containerRef} className={styles.tagWrapper}>
        {tags.slice(0, visibleCount).map((tag, index) => (
          <Tag key={index} label={tag} />
        ))}
      </div>
      {hiddenCount > 0 && (
        <div className={styles.dropdownContainer} ref={dropdownRef}>
          <button
            className={styles.moreButton}
            onClick={() => setShowDropdown(!showDropdown)}
          >
            +{hiddenCount}
          </button>
          {showDropdown && (
            <div className={styles.dropdown}>
              {tags.slice(visibleCount).map((tag, index) => (
                <Tag key={index} label={tag} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}


import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import styles from './UsersAndRoles.module.scss';

export const ChipsWithOverflow = ({
  values,
  emptyLabel,
  maxRows = 2,
}: {
  values: string[];
  emptyLabel: string;
  maxRows?: number;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const normalizedValues = useMemo(() => {
    if (values.includes('Все')) return ['Все'];

    return values;
  }, [values]);

  const [visibleCount, setVisibleCount] = useState(normalizedValues.length);

  useEffect(() => {
    setVisibleCount(normalizedValues.length);
  }, [normalizedValues.length]);

  useEffect(() => {
    const el = containerRef.current;

    if (!el || typeof ResizeObserver === 'undefined') return;

    const ro = new ResizeObserver(() => {
      setVisibleCount(normalizedValues.length);
    });

    ro.observe(el);

    return () => ro.disconnect();
  }, [normalizedValues.length]);

  useLayoutEffect(() => {
    const el = containerRef.current;

    if (!el) return;

    const raf = requestAnimationFrame(() => {
      const children = Array.from(el.children) as HTMLElement[];
      const tops = new Set<number>();

      for (const child of children) {
        if (child.offsetParent === null) continue;

        tops.add(child.offsetTop);
      }

      if (tops.size > maxRows && visibleCount > 0) {
        setVisibleCount((prev) => Math.max(0, prev - 1));
      }
    });

    return () => cancelAnimationFrame(raf);
  }, [visibleCount, maxRows, normalizedValues]);

  const hiddenCnt = Math.max(0, normalizedValues.length - visibleCount);
  const visibleValues = normalizedValues.slice(0, visibleCount);

  return (
    <div ref={containerRef} className={styles.itemsWrapper}>
      {normalizedValues.length === 0 ? (
        emptyLabel ? (
          <div className={styles.itemWrapper}>{emptyLabel}</div>
        ) : null
      ) : (
        <>
          {visibleValues.map((value, idx) => (
            <div key={`${value}-${idx}`} className={styles.itemWrapper}>
              {value}
            </div>
          ))}
          {hiddenCnt > 0 ? (
            <div className={`${styles.itemWrapper} ${styles.infoItem}`}>
              <div>+{hiddenCnt}</div>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
};

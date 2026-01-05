import { useEffect, RefObject } from 'react';

export const useStickyColumnWidth = (
  innerRef: RefObject<HTMLDivElement | null>,
  contentRef: RefObject<HTMLDivElement | null>,
  dependency?: unknown,
) => {
  useEffect(() => {
    const isBrowser = typeof window !== 'undefined';
    const supportsResizeObserver = isBrowser && 'ResizeObserver' in window;

    if (!isBrowser || !supportsResizeObserver) {
      return;
    }

    const updateWidth = () => {
      if (!innerRef.current || !contentRef.current) {
        return;
      }

      requestAnimationFrame(() => {
        if (innerRef.current && contentRef.current) {
          const width = innerRef.current.offsetWidth;
          contentRef.current.style.width = `${width}px`;
        }
      });
    };

    updateWidth();

    const resizeObserver = new ResizeObserver(updateWidth);

    if (innerRef.current) {
      resizeObserver.observe(innerRef.current);
    }

    return () => {
      resizeObserver.disconnect();
    };
  }, [dependency]);
};


import { useEffect, useRef, useCallback } from 'react';

interface UseTableCellSelectionOptions {
  cellSelector?: string;
  containerSelector?: string;
  selectedClass?: string;
}

export const useTableCellSelection = ({
                                        cellSelector = '[data-cell-value]',
                                        containerSelector = '',
                                        selectedClass = 'cell-selected',
                                      }: UseTableCellSelectionOptions = {}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const selectedCellRef = useRef<HTMLElement | null>(null);

  const cleanValue = (text: string): string => {
    return text
      .replace(/[^\d,.-]/g, '')
      .replace(/\s+/g, '')
      .replace(/\.(\d*)\.(?=\d)/g, '.$1')
      .replace(/,(\d{3})/g, '$1');
  };

  const copyToClipboard = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
  }, []);

  const clearSelection = useCallback(() => {
    if (selectedCellRef.current) {
      selectedCellRef.current.classList.remove(selectedClass);
      selectedCellRef.current = null;
    }
  }, [selectedClass]);

  const handleCellClick = useCallback(
    (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const cell = target.closest(cellSelector);

      const container = containerSelector
        ? (target.closest(containerSelector) as HTMLElement)
        : containerRef.current;
      if (!container || !container.contains(target)) return;

      if (!cell) {
        clearSelection();
        return;
      }

      if (selectedCellRef.current) {
        selectedCellRef.current.classList.remove(selectedClass);
      }

      cell.classList.add(selectedClass);
      selectedCellRef.current = cell as HTMLElement;
    },
    [cellSelector, containerSelector, selectedClass, clearSelection]
  );

  const handleClickOutside = useCallback(
    (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const container = containerRef.current;
      if (container && !container.contains(target)) {
        clearSelection();
      }
    },
    [clearSelection]
  );
  const handleCopy = useCallback(
    (e: ClipboardEvent) => {
      if (!selectedCellRef.current) return;

      const text = selectedCellRef.current.textContent || '';
      const cleaned = cleanValue(text);

      e.preventDefault();
      copyToClipboard(cleaned);
    },
    [copyToClipboard]
  );

  const handleContextMenu = useCallback(
    (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const cell = target.closest(cellSelector);
      if (!cell) return;

      if (selectedCellRef.current === cell) {
        setTimeout(() => {
          document.addEventListener('copy', handleCopy, { once: true });
        }, 0);
      }
    },
    [cellSelector, handleCopy]
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener('click', handleCellClick);
    document.addEventListener('click', handleClickOutside);
    document.addEventListener('copy', handleCopy);
    container.addEventListener('contextmenu', handleContextMenu);

    return () => {
      container.removeEventListener('click', handleCellClick);
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('copy', handleCopy);
      container.removeEventListener('contextmenu', handleContextMenu);
    };
  }, [handleCellClick, handleClickOutside, handleCopy, handleContextMenu]);

  return {
    containerRef,
    selectedCell: selectedCellRef.current,
    cleanValue,
  };
};
// src/hooks/useTableCellSelection.ts
import { useEffect, useRef, useCallback } from 'react';

interface UseTableCellSelectionOptions {
  /** Селектор ячеек с данными (не заголовки) */
  cellSelector?: string;
  /** Селектор контейнера (по умолчанию — сам ref) */
  containerSelector?: string;
  /** Класс для выделенной ячейки */
  selectedClass?: string;
}

export const useTableCellSelection = ({
                                        cellSelector = '[data-cell-value]',
                                        containerSelector = '',
                                        selectedClass = 'cell-selected',
                                      }: UseTableCellSelectionOptions = {}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const selectedCellRef = useRef<HTMLElement | null>(null);

  // Очистка значения
  const cleanValue = (text: string): string => {
    return text
      .replace(/[^\d,.-]/g, '') // Удаляем всё кроме цифр, запятых, точек, минусов
      .replace(/\s+/g, '')      // Удаляем все пробелы
      .replace(/\.(\d*)\.(?=\d)/g, '.$1') // Защита от нескольких точек
      .replace(/,(\d{3})/g, '$1'); // Убираем запятые как разделители тысяч
  };

  // Копирование в буфер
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

  // Обработчик клика по ячейке
  const handleCellClick = useCallback(
    (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const cell = target.closest(cellSelector);
      if (!cell) return;

      const container = containerSelector
        ? (cell.closest(containerSelector) as HTMLElement)
        : containerRef.current;
      if (!container || !container.contains(cell)) return;

      // Снимаем выделение с предыдущей
      if (selectedCellRef.current) {
        selectedCellRef.current.classList.remove(selectedClass);
      }

      // Выделяем новую
      cell.classList.add(selectedClass);
      selectedCellRef.current = cell as HTMLElement;
    },
    [cellSelector, containerSelector, selectedClass]
  );

  // Снятие выделения при клике вне
  const handleClickOutside = useCallback(
    (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const container = containerRef.current;
      if (container && !container.contains(target)) {
        if (selectedCellRef.current) {
          selectedCellRef.current.classList.remove(selectedClass);
          selectedCellRef.current = null;
        }
      }
    },
    [selectedClass]
  );

  // Обработчик копирования (Ctrl+C)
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

  // Поддержка контекстного меню
  const handleContextMenu = useCallback(
    (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const cell = target.closest(cellSelector);
      if (!cell) return;

      // Если клик по уже выделенной — позволяем копирование
      if (selectedCellRef.current === cell) {
        setTimeout(() => {
          document.addEventListener('copy', handleCopy, { once: true });
        }, 0);
      }
    },
    [cellSelector, handleCopy]
  );

  // Подписка на события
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
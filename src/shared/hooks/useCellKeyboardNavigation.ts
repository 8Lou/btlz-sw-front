'use client';

import { useEffect } from 'react';
import {
  clickEditableCellTriggerInElement,
  selectCellAndScrollIntoView,
  selectScrollAndActivateEditableCell,
} from '@/shared/lib/cellTableNavigation';
import type { CellCoord } from '@/shared/lib/cellTableNavigation';

export type UseCellKeyboardNavigationStore<
  TSelectionRange,
  TTable,
  TDirection extends string = 'right' | 'left' | 'down' | 'up',
> = {
  getState: () => {
    selection: TSelectionRange | null;
    table: TTable | null;
    clearSelection: () => void;
    getNextCell: (direction: TDirection) => CellCoord | null;
    getSelectedSingleCell: () => CellCoord | null;
    selectCell: (rowIndex: number, colIndex: number) => void;
  };
};

function defaultIsEditableElement(el: Element | null): boolean {
  if (!(el instanceof HTMLElement)) return false;

  const tag = el.tagName;

  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;

  return el.isContentEditable;
}

export function useCellKeyboardNavigation<
  TSelectionRange,
  TTable,
  TNormalizedRange,
  TDirection extends string,
>(params: {
  store: UseCellKeyboardNavigationStore<TSelectionRange, TTable, TDirection>;
  getCellElement: (cell: CellCoord) => HTMLElement | null;
  normalizeRangeForCopy: (
    range: TSelectionRange,
  ) => TNormalizedRange & { startRow: number; startCol: number };
  buildTSV: (table: TTable, range: TNormalizedRange) => string;
  isEditableElement?: (activeElement: Element | null) => boolean;
  activateEditableCell?: (cellEl: HTMLElement) => void;
  onCopyText?: (tsv: string) => void;
  /** Вызывается после успешного копирования с нормализованным диапазоном. */
  onCopyRange?: (range: TNormalizedRange) => void;
  /** Обработчик вставки. Получает сырой текст из буфера и текущее (нормализованное) выделение. */
  onPasteText?: (text: string, range: TNormalizedRange) => void;
}) {
  const {
    store,
    getCellElement,
    normalizeRangeForCopy,
    buildTSV,
    isEditableElement = defaultIsEditableElement,
    activateEditableCell = clickEditableCellTriggerInElement,
    onCopyText = (tsv) => {
      navigator.clipboard.writeText(tsv);
    },
    onCopyRange,
    onPasteText,
  } = params;

  useEffect(() => {
    const selectAndScroll = (cell: CellCoord) => {
      selectCellAndScrollIntoView({
        getCellElement,
        cell,
        selectCell: (row, col) => store.getState().selectCell(row, col),
      });
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;

      if (isEditableElement(document.activeElement)) return;

      const {
        selection,
        table: t,
        clearSelection,
        getNextCell,
        getSelectedSingleCell,
      } = store.getState();

      if (e.key === 'Tab' && selection) {
        e.preventDefault();
        const next = getNextCell((e.shiftKey ? 'left' : 'right') as TDirection);

        if (next) {
          selectScrollAndActivateEditableCell({
            getCellElement,
            cell: next,
            selectCell: (row, col) => store.getState().selectCell(row, col),
            activateEditableCell,
          });
        }

        return;
      }

      if (e.key === 'Enter' && selection) {
        e.preventDefault();
        const next = getNextCell('down' as TDirection);

        if (next) {
          selectScrollAndActivateEditableCell({
            getCellElement,
            cell: next,
            selectCell: (row, col) => store.getState().selectCell(row, col),
            activateEditableCell,
          });
        }

        return;
      }

      if (e.key === 'Escape') {
        if (!selection) {
          clearSelection();

          return;
        }

        e.preventDefault();
        const singleCell = getSelectedSingleCell();

        if (singleCell) {
          selectAndScroll(singleCell);

          return;
        }

        const normalized = normalizeRangeForCopy(selection);

        selectAndScroll({ row: normalized.startRow, col: normalized.startCol });

        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'c' && selection && t) {
        const normalized = normalizeRangeForCopy(selection);
        const tsv = buildTSV(t, normalized);

        e.preventDefault();

        if (tsv) {
          onCopyText(tsv);
          onCopyRange?.(normalized);
        }
        
      }
    };

    /** Вставка через событие paste: текст из clipboardData доступен без Clipboard API (readText). */
    const onPaste = (e: ClipboardEvent) => {
      if (e.defaultPrevented) return;

      if (isEditableElement(document.activeElement)) return;

      const { selection } = store.getState();

      if (!selection || !onPasteText) return;

      const text = e.clipboardData?.getData('text/plain') ?? '';

      if (!text) return;

      e.preventDefault();
      onPasteText(text, normalizeRangeForCopy(selection));
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('paste', onPaste);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('paste', onPaste);
    };
  }, [
    activateEditableCell,
    buildTSV,
    getCellElement,
    isEditableElement,
    normalizeRangeForCopy,
    onCopyText,
    onCopyRange,
    onPasteText,
    store,
  ]);
}

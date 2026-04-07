import clsx from 'clsx';
import { useEffect, useRef, type ReactNode } from 'react';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';

/** Соответствует Tailwind h-9, пока не измерен реальный offsetHeight */
const OVERLAY_HEIGHT_FALLBACK_PX = 36;
const GAP_ABOVE_COLUMN_PX = 6;

const PREPEND_TOOLBAR_CELL_SELECTOR = '[data-prepend-toolbar-cell]';

export interface ColumnOverlayProps {
  /** Внешний контейнер таблицы (с role="grid" внутри) */
  containerEl: HTMLDivElement | null;
  /** Значение data-column-id на элементе внутри заголовка колонки */
  columnId: string;
  /** Ширина оверлея в px — используется для горизонтального центрирования над колонкой */
  width: number;
  /** CSS-цвет для border и text (например, '#f59e0b' или 'var(--color-yellow-400)') */
  color?: string;
  /** Доп. классы для сдвига относительно расчётной позиции */
  className?: string;
  title?: string;
  children?: ReactNode;
}

/**
 * Абсолютно позиционированный элемент, который всегда находится
 * горизонтально над указанной колонкой таблицы (вне таблицы).
 *
 * Для подключения: добавь data-column-id="<columnId>" на любой элемент
 * внутри header-рендера нужной колонки.
 */
export function ColumnOverlay({
  containerEl,
  columnId,
  width,
  color,
  className,
  title,
  children,
}: ColumnOverlayProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerEl) return;

    const overlay = overlayRef.current;
    if (!overlay) return;

    const updatePosition = () => {
      const el = containerEl.querySelector<HTMLElement>(`[data-column-id="${columnId}"]`);
      if (!el) {
        overlay.classList.add('invisible');
        return;
      }
      const containerRect = containerEl.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      const overlayH = overlay.offsetHeight > 0 ? overlay.offsetHeight : OVERLAY_HEIGHT_FALLBACK_PX;
      const left = elRect.left - containerRect.left + (elRect.width - width) / 2;

      const prependToolbarCell = containerEl.querySelector<HTMLElement>(
        PREPEND_TOOLBAR_CELL_SELECTOR,
      );
      let top: number;
      if (prependToolbarCell) {
        top = prependToolbarCell.getBoundingClientRect().bottom - containerRect.top - overlayH;
      } else {
        top = elRect.top - containerRect.top - overlayH - GAP_ABOVE_COLUMN_PX;
      }

      overlay.style.top = `${top}px`;
      overlay.style.left = `${left}px`;
      overlay.classList.remove('invisible');
    };

    updatePosition();
    requestAnimationFrame(() => updatePosition());

    const scrollEl = containerEl.querySelector<HTMLElement>('[role="grid"]');
    scrollEl?.addEventListener('scroll', updatePosition, { passive: true });

    const ro = new ResizeObserver(updatePosition);
    ro.observe(containerEl);

    return () => {
      scrollEl?.removeEventListener('scroll', updatePosition);
      ro.disconnect();
    };
  }, [containerEl, columnId, width]);

  return (
    <div
      ref={overlayRef}
      className={clsx('absolute invisible left-0 top-0 z-30 h-9 rounded-md border', className)}
      style={{ borderColor: color, color, width: width }}
    >
      <InfoTooltip
        text={title}
        parentClassName="has-tooltip-indicator w-full h-full flex items-center justify-center"
      >
        <div className="cursor-pointer flex flex-col items-center justify-center text-xs font-medium">
          <span>{title}</span>
          <span>{children}</span>
        </div>
      </InfoTooltip>
    </div>
  );
}

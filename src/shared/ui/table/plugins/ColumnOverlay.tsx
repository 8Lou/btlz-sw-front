import clsx from 'clsx';
import { useEffect, useRef, type ReactNode } from 'react';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';

interface ColumnOverlayProps {
  /** Внешний контейнер таблицы (с role="grid" внутри) */
  containerEl: HTMLDivElement | null;
  /** Значение data-column-id на элементе внутри заголовка колонки */
  columnId: string;
  /** Ширина оверлея в px — используется для горизонтального центрирования над колонкой */
  width: number;
  /** CSS-цвет для border и text (например, '#f59e0b' или 'var(--color-yellow-400)') */
  color?: string;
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
      overlay.style.left = `${elRect.left - containerRect.left + (elRect.width - width) / 2}px`;
      overlay.classList.remove('invisible');
    };

    updatePosition();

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
      className={clsx('absolute invisible border top-16.5 z-10 h-9 rounded-md', className)}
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

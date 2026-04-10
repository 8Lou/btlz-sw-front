import { CSSProperties, ReactNode } from 'react';

export type PopoverPlacement =
  | 'top'
  | 'topLeft'
  | 'topRight'
  | 'bottom'
  | 'bottomLeft'
  | 'bottomRight'
  | 'left'
  | 'leftTop'
  | 'leftBottom'
  | 'right'
  | 'rightTop'
  | 'rightBottom';

export type PopoverTrigger = 'hover' | 'focus' | 'click';

export interface PopoverProps {
  /** Содержимое popover */
  content: ReactNode;
  /** Заголовок popover */
  title?: ReactNode;
  /** Элемент, при наведении/клике на который показывается popover */
  children: ReactNode;
  /** Позиционирование popover */
  placement?: PopoverPlacement;
  /** Способ вызова popover */
  trigger?: PopoverTrigger;
  /** Управляемое состояние видимости */
  visible?: boolean;
  /** Callback при изменении видимости */
  onVisibleChange?: (visible: boolean) => void;
  /** Дополнительный CSS-класс */
  className?: string;
  /** Класс для порталируемого элемента .popover-content (оболочка контента) */
  portalClassName?: string;
  /** Дополнительные стили */
  style?: CSSProperties;
  /** Темная тема */
  dark?: boolean;
  /** Смещение popover относительно target */
  offset?: number;
  /** Горизонтальное смещение popover (положительное — вправо, отрицательное — влево) */
  shiftX?: number;
  /** Вертикальное смещение popover (положительное — вниз, отрицательное — вверх) */
  shiftY?: number;
  /** Z-index popover */
  zIndex?: number;
  forceInnerStyles?: CSSProperties;
  clickOutSideClb?: () => void;
  triggerBlock?: boolean;
}

export interface PopoverState {
  visible: boolean;
}

export interface PopoverRef {
  /** Вручную показать popover */
  show: () => void;
  /** Вручную скрыть popover */
  hide: () => void;
  /** Переключить видимость popover */
  toggle: () => void;
}

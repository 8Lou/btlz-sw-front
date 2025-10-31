import React, { CSSProperties, useEffect, useImperativeHandle, useRef, useState } from 'react';
import './Popover.scss';
import { PopoverProps, PopoverRef } from './types';

const Popover = React.forwardRef<PopoverRef, PopoverProps>(
  (
    {
      children,
      content,
      title,
      placement = 'top',
      trigger = 'hover',
      visible: controlledVisible,
      onVisibleChange,
      className = '',
      style,
      dark = false,
      offset = 8,
      zIndex = 1060,
      forceInnerStyles = {},
      clickOutSideClb,
      ...props
    },
    ref,
  ) => {
    const [uncontrolledVisible, setUncontrolledVisible] = useState<boolean>(false);
    const [adjustedPlacement, setAdjustedPlacement] = useState<string>(placement);
    const [popoverStyle, setPopoverStyle] = useState<CSSProperties>({});
    const popoverRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const isControlled = controlledVisible !== undefined;
    const visible = isControlled ? controlledVisible : uncontrolledVisible;

    const setVisible = (value: boolean) => {
      if (!isControlled) {
        setUncontrolledVisible(value);
      }
      onVisibleChange?.(value);
    };

    // Методы для использования с ref
    useImperativeHandle(ref, () => ({
      show: () => setVisible(true),
      hide: () => setVisible(false),
      toggle: () => setVisible(!visible),
    }));

    // Обработчики событий
    const handleMouseEnter = () => {
      if (trigger === 'hover') setVisible(true);
    };

    const handleMouseLeave = () => {
      if (trigger === 'hover') setVisible(false);
    };

    const handleClick = () => {
      if (trigger === 'click') setVisible(!visible);
    };

    const handleFocus = () => {
      if (trigger === 'focus') setVisible(true);
    };

    const handleBlur = () => {
      if (trigger === 'focus') setVisible(false);
    };

    // Закрытие по клику вне компонента
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (
          trigger === 'click' &&
          visible &&
          popoverRef.current &&
          !popoverRef.current.contains(event.target as Node) &&
          triggerRef.current &&
          !triggerRef.current.contains(event.target as Node)
        ) {
          setVisible(false);
          if (clickOutSideClb) {
            clickOutSideClb();
          }
        }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }, [visible, trigger]);

    // Функция для проверки видимости и корректировки позиции
    const calculatePopoverPosition = () => {
      if (!triggerRef.current || !popoverRef.current) return;

      const triggerRect = triggerRef.current.getBoundingClientRect();
      const popoverRect = popoverRef.current.getBoundingClientRect();

      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      let newPlacement = placement;

      // Проверяем, выходит ли popover за границы viewport и корректируем позицию
      switch (placement) {
        case 'top':
          if (triggerRect.top - popoverRect.height - offset < 0) {
            newPlacement = 'bottom';
          }
          break;
        case 'topLeft':
          if (triggerRect.top - popoverRect.height - offset < 0) {
            newPlacement = 'bottomLeft';
          } else if (triggerRect.left + popoverRect.width > viewportWidth) {
            newPlacement = 'topRight';
          }
          break;
        case 'topRight':
          if (triggerRect.top - popoverRect.height - offset < 0) {
            newPlacement = 'bottomRight';
          } else if (triggerRect.right - popoverRect.width < 0) {
            newPlacement = 'topLeft';
          }
          break;
        case 'bottom':
          if (triggerRect.bottom + popoverRect.height + offset > viewportHeight) {
            newPlacement = 'top';
          }
          break;
        case 'bottomLeft':
          if (triggerRect.bottom + popoverRect.height + offset > viewportHeight) {
            newPlacement = 'topLeft';
          } else if (triggerRect.left + popoverRect.width > viewportWidth) {
            newPlacement = 'bottomRight';
          }
          break;
        case 'bottomRight':
          if (triggerRect.bottom + popoverRect.height + offset > viewportHeight) {
            newPlacement = 'topRight';
          } else if (triggerRect.right - popoverRect.width < 0) {
            newPlacement = 'bottomLeft';
          }
          break;
        case 'left':
          if (triggerRect.left - popoverRect.width - offset < 0) {
            newPlacement = 'right';
          }
          break;
        case 'leftTop':
          if (triggerRect.left - popoverRect.width - offset < 0) {
            newPlacement = 'rightTop';
          } else if (triggerRect.top + popoverRect.height > viewportHeight) {
            newPlacement = 'leftBottom';
          }
          break;
        case 'leftBottom':
          if (triggerRect.left - popoverRect.width - offset < 0) {
            newPlacement = 'rightBottom';
          } else if (triggerRect.bottom - popoverRect.height < 0) {
            newPlacement = 'leftTop';
          }
          break;
        case 'right':
          if (triggerRect.right + popoverRect.width + offset > viewportWidth) {
            newPlacement = 'left';
          }
          break;
        case 'rightTop':
          if (triggerRect.right + popoverRect.width + offset > viewportWidth) {
            newPlacement = 'leftTop';
          } else if (triggerRect.top + popoverRect.height > viewportHeight) {
            newPlacement = 'rightBottom';
          }
          break;
        case 'rightBottom':
          if (triggerRect.right + popoverRect.width + offset > viewportWidth) {
            newPlacement = 'leftBottom';
          } else if (triggerRect.bottom - popoverRect.height < 0) {
            newPlacement = 'rightTop';
          }
          break;
      }

      setAdjustedPlacement(newPlacement);

      // Рассчитываем стили на основе скорректированного размещения
      const popoverHeight = popoverRect.height;
      const popoverWidth = popoverRect.width;

      const baseStyle: CSSProperties = {
        position: 'fixed',
        zIndex,
        ...style,
      };

      const calculateHorizontalCenter = (): number => {
        return triggerRect.left + triggerRect.width / 2 - popoverWidth / 2;
      };

      const calculateVerticalCenter = (): number => {
        return triggerRect.top + triggerRect.height / 2 - popoverHeight / 2;
      };

      let calculatedStyle: CSSProperties = {};

      switch (newPlacement) {
        case 'top':
          calculatedStyle = {
            ...baseStyle,
            top: Math.max(offset, triggerRect.top - popoverHeight - offset),
            left: Math.max(
              offset,
              Math.min(viewportWidth - popoverWidth - offset, calculateHorizontalCenter()),
            ),
          };
          break;
        case 'topLeft':
          calculatedStyle = {
            ...baseStyle,
            top: Math.max(offset, triggerRect.top - popoverHeight - offset),
            left: Math.max(offset, triggerRect.left),
          };
          break;
        case 'topRight':
          calculatedStyle = {
            ...baseStyle,
            top: Math.max(offset, triggerRect.top - popoverHeight - offset),
            left: Math.min(viewportWidth - popoverWidth - offset, triggerRect.right - popoverWidth),
          };
          break;
        case 'bottom':
          calculatedStyle = {
            ...baseStyle,
            top: Math.min(viewportHeight - popoverHeight - offset, triggerRect.bottom + offset),
            left: Math.max(
              offset,
              Math.min(viewportWidth - popoverWidth - offset, calculateHorizontalCenter()),
            ),
          };
          break;
        case 'bottomLeft':
          calculatedStyle = {
            ...baseStyle,
            top: Math.min(viewportHeight - popoverHeight - offset, triggerRect.bottom + offset),
            left: Math.max(offset, triggerRect.left),
          };
          break;
        case 'bottomRight':
          calculatedStyle = {
            ...baseStyle,
            top: Math.min(viewportHeight - popoverHeight - offset, triggerRect.bottom + offset),
            left: Math.min(viewportWidth - popoverWidth - offset, triggerRect.right - popoverWidth),
          };
          break;
        case 'left':
          calculatedStyle = {
            ...baseStyle,
            top: Math.max(
              offset,
              Math.min(viewportHeight - popoverHeight - offset, calculateVerticalCenter()),
            ),
            left: Math.max(offset, triggerRect.left - popoverWidth - offset),
          };
          break;
        case 'leftTop':
          calculatedStyle = {
            ...baseStyle,
            top: Math.max(offset, triggerRect.top),
            left: Math.max(offset, triggerRect.left - popoverWidth - offset),
          };
          break;
        case 'leftBottom':
          calculatedStyle = {
            ...baseStyle,
            top: Math.min(
              viewportHeight - popoverHeight - offset,
              triggerRect.bottom - popoverHeight,
            ),
            left: Math.max(offset, triggerRect.left - popoverWidth - offset),
          };
          break;
        case 'right':
          calculatedStyle = {
            ...baseStyle,
            top: Math.max(
              offset,
              Math.min(viewportHeight - popoverHeight - offset, calculateVerticalCenter()),
            ),
            left: Math.min(viewportWidth - popoverWidth - offset, triggerRect.right + offset),
          };
          break;
        case 'rightTop':
          calculatedStyle = {
            ...baseStyle,
            top: Math.max(offset, triggerRect.top),
            left: Math.min(viewportWidth - popoverWidth - offset, triggerRect.right + offset),
          };
          break;
        case 'rightBottom':
          calculatedStyle = {
            ...baseStyle,
            top: Math.min(
              viewportHeight - popoverHeight - offset,
              triggerRect.bottom - popoverHeight,
            ),
            left: Math.min(viewportWidth - popoverWidth - offset, triggerRect.right + offset),
          };
          break;
        default:
          calculatedStyle = {
            ...baseStyle,
            top: Math.max(offset, triggerRect.top - popoverHeight - offset),
            left: Math.max(
              offset,
              Math.min(viewportWidth - popoverWidth - offset, calculateHorizontalCenter()),
            ),
          };
      }

      setPopoverStyle(calculatedStyle);
    };

    // Эффект для расчета позиции при изменении видимости
    useEffect(() => {
      if (visible) {
        // Используем setTimeout чтобы дать popover отрендериться и получить реальные размеры
        const timer = setTimeout(() => {
          calculatePopoverPosition();
        }, 0);

        return () => clearTimeout(timer);
      }
    }, [visible]);

    // Эффект для обработки ресайза
    useEffect(() => {
      if (visible) {
        const handleResize = () => {
          calculatePopoverPosition();
        };

        window.addEventListener('resize', handleResize);
        return () => {
          window.removeEventListener('resize', handleResize);
        };
      }
    }, [visible]);

    const popoverClasses = ['popover-content', `popover-${adjustedPlacement}`, dark ? 'dark' : '']
      .filter(Boolean)
      .join(' ');

    return (
      <div ref={containerRef} className={`popover-container ${className}`} {...props}>
        {/* Trigger элемент */}
        <div
          ref={triggerRef}
          className="popover-trigger"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onClick={handleClick}
          onFocus={handleFocus}
          onBlur={handleBlur}
          tabIndex={trigger === 'focus' ? 0 : undefined}
          style={{ display: 'inline-block' }}
        >
          {children}
        </div>

        {/* Popover контент */}
        {visible && (
          <div
            ref={popoverRef}
            className={popoverClasses}
            style={popoverStyle}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            <div style={forceInnerStyles} className="popover-inner">
              {title && <div className="popover-title">{title}</div>}
              <div className="popover-inner-content">{content}</div>
            </div>
          </div>
        )}
      </div>
    );
  },
);

Popover.displayName = 'Popover';

export default Popover;
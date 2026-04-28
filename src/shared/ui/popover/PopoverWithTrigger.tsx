import clsx from 'clsx';
import React, { CSSProperties, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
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
      shiftX = 0,
      shiftY = 0,
      zIndex = 1060,
      forceInnerStyles = {},
      clickOutSideClb,
      triggerBlock = false,
      ...props
    },
    ref,
  ) => {
    const [uncontrolledVisible, setUncontrolledVisible] = useState<boolean>(false);
    const [adjustedPlacement, setAdjustedPlacement] = useState<string>(placement);
    const [popoverStyle, setPopoverStyle] = useState<CSSProperties>({
      position: 'fixed',
      top: 0,
      left: 0,
      zIndex,
      ...style,
    });
    const [isPositionCalculated, setIsPositionCalculated] = useState<boolean>(false);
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

    useImperativeHandle(ref, () => ({
      show: () => setVisible(true),
      hide: () => setVisible(false),
      toggle: () => setVisible(!visible),
    }));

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

    const calculatePopoverPosition = () => {
      if (!triggerRef.current || !popoverRef.current) return;

      const triggerRect = triggerRef.current.getBoundingClientRect();
      const popoverRect = popoverRef.current.getBoundingClientRect();

      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      let newPlacement = placement;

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

      if (calculatedStyle.left !== undefined) {
        calculatedStyle.left = Number(calculatedStyle.left ?? 0) + shiftX;
      }
      if (calculatedStyle.top !== undefined) {
        calculatedStyle.top = Number(calculatedStyle.top ?? 0) + shiftY;
      }

      setPopoverStyle(calculatedStyle);
    };

    useEffect(() => {
      if (!visible) {
        setIsPositionCalculated(false);
        return;
      }

      const timer = setTimeout(() => {
        calculatePopoverPosition();
        setIsPositionCalculated(true);
      }, 0);

      return () => clearTimeout(timer);
    }, [visible]);

    useEffect(() => {
      if (!visible) return;

      const handleReposition = (event?: Event) => {
        if (
          event?.type === 'scroll' &&
          popoverRef.current &&
          event.target instanceof Node &&
          popoverRef.current.contains(event.target)
        )
          return;

        calculatePopoverPosition();
      };

      window.addEventListener('resize', handleReposition);
      window.addEventListener('scroll', handleReposition, true);
      return () => {
        window.removeEventListener('resize', handleReposition);
        window.removeEventListener('scroll', handleReposition, true);
      };
    }, [visible]);

    const popoverClasses = ['popover-content', `popover-${adjustedPlacement}`, dark ? 'dark' : '']
      .filter(Boolean)
      .join(' ');

    let popoverElement: React.ReactElement | null = null;
    if (visible) {
      popoverElement = (
        <div
          ref={popoverRef}
          className={popoverClasses}
          style={{
            ...popoverStyle,
            visibility: isPositionCalculated ? 'visible' : 'hidden',
            pointerEvents: isPositionCalculated ? undefined : 'none',
          }}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          <div style={forceInnerStyles} className="popover-inner">
            {title && <div className="popover-title">{title}</div>}
            <div className="popover-inner-content">{content}</div>
          </div>
        </div>
      );
    }

    const renderPopover = () => {
      if (!popoverElement) return null;
      if (trigger === 'click') {
        return createPortal(popoverElement, document.body);
      }
      return popoverElement;
    };

    return (
      <div ref={containerRef} className={`popover-container ${className}`} {...props}>
        <div
          ref={triggerRef}
          className={clsx('popover-trigger', triggerBlock ? 'block' : 'inline-block')}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onClick={handleClick}
          onFocus={handleFocus}
          onBlur={handleBlur}
          tabIndex={trigger === 'focus' ? 0 : undefined}
        >
          {children}
        </div>
        {renderPopover()}
      </div>
    );
  },
);

Popover.displayName = 'Popover';

export default Popover;

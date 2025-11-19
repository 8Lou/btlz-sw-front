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
    }, [visible, trigger, clickOutSideClb]);

    const calculatePopoverPosition = () => {
      if (!triggerRef.current || !popoverRef.current) return;

      const triggerRect = triggerRef.current.getBoundingClientRect();
      const popoverRect = popoverRef.current.getBoundingClientRect();

      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      const newPlacement = placement;

      setAdjustedPlacement(newPlacement);

      const baseStyle: CSSProperties = {
        position: 'fixed',
        zIndex,
        ...style,
      };

      const calculateHorizontalCenter = (): number =>
        triggerRect.left + triggerRect.width / 2 - popoverRect.width / 2;

      const calculateVerticalCenter = (): number =>
        triggerRect.top + triggerRect.height / 2 - popoverRect.height / 2;

      let calculatedStyle: CSSProperties = {};

      switch (newPlacement) {
        case 'top':
          calculatedStyle = {
            ...baseStyle,
            top: Math.max(offset, triggerRect.top - popoverRect.height - offset),
            left: Math.max(
              offset,
              Math.min(viewportWidth - popoverRect.width - offset, calculateHorizontalCenter()),
            ),
          };
          break;
        case 'right':
          calculatedStyle = {
            ...baseStyle,
            top: Math.max(
              offset,
              Math.min(viewportHeight - popoverRect.height - offset, calculateVerticalCenter()),
            ),
            left: Math.min(viewportWidth - popoverRect.width - offset, triggerRect.right + offset),
          };
          break;
        default:
          calculatedStyle = {
            ...baseStyle,
            top: Math.max(offset, triggerRect.top - popoverRect.height - offset),
            left: Math.max(
              offset,
              Math.min(viewportWidth - popoverRect.width - offset, calculateHorizontalCenter()),
            ),
          };
      }

      setPopoverStyle(calculatedStyle);
    };

    useEffect(() => {
      if (visible) {
        const timer = setTimeout(() => {
          calculatePopoverPosition();
        }, 0);
        return () => clearTimeout(timer);
      }
    }, [visible]);

    useEffect(() => {
      if (visible) {
        const handleResize = () => {
          calculatePopoverPosition();
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
      }
    }, [visible]);

    const portalRoot = document.body;

    const popoverClasses = ['popover-content', `popover-${adjustedPlacement}`, dark ? 'dark' : '']
      .filter(Boolean)
      .join(' ');

    return (
      <div ref={containerRef} className={`popover-container ${className}`} {...props}>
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

        {visible &&
          portalRoot &&
          createPortal(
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
            </div>,
            portalRoot,
          )}
      </div>
    );
  },
);

Popover.displayName = 'Popover';

export default Popover;

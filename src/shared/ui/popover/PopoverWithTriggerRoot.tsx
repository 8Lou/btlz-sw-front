import React, {
  CSSProperties,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import './Popover.scss';
import { PopoverProps, PopoverRef } from './types';

type PopoverInstance = {
  close: () => void;
  isOpen: () => boolean;
};

const clickPopoverRegistry = new Set<PopoverInstance>();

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
      portalClassName = '',
      style,
      dark = false,
      offset = 8,
      shiftX = 0,
      shiftY = 0,
      zIndex = 1060,
      forceInnerStyles = {},
      clickOutSideClb,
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
    const openTimeRef = useRef<number>(Date.now() - 1000);
    const visibleRef = useRef<boolean>(false);

    const isControlled = controlledVisible !== undefined;
    const visible = isControlled ? controlledVisible : uncontrolledVisible;

    useEffect(() => {
      visibleRef.current = visible;
    }, [uncontrolledVisible, controlledVisible, isControlled, visible]);

    const setVisible = useCallback(
      (value: boolean) => {
        if (!isControlled) {
          setUncontrolledVisible(value);
        }

        if (onVisibleChange) {
          onVisibleChange(value);
        }
      },
      [isControlled, onVisibleChange],
    );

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

    const instanceRef = useRef<PopoverInstance | null>(null);

    useEffect(() => {
      if (trigger === 'click') {
        const oldInstance = instanceRef.current;

        instanceRef.current = {
          close: () => setVisible(false),
          isOpen: () => visibleRef.current,
        };

        if (oldInstance) {
          clickPopoverRegistry.delete(oldInstance);
        }

        clickPopoverRegistry.add(instanceRef.current);

        return () => {
          if (instanceRef.current) {
            clickPopoverRegistry.delete(instanceRef.current);
            instanceRef.current = null;
          }
        };
      }
    }, [trigger, visible, setVisible]);

    const handleClick = () => {
      if (trigger === 'click') {
        const newVisible = !visible;

        if (newVisible) {
          clickPopoverRegistry.forEach((instance) => {
            if (instance !== instanceRef.current && instance.isOpen()) {
              instance.close();
            }
          });
        }

        openTimeRef.current = Date.now();
        setVisible(newVisible);
      }
    };

    const handleFocus = () => {
      if (trigger === 'focus') setVisible(true);
    };

    const handleBlur = () => {
      if (trigger === 'focus') setVisible(false);
    };

    useEffect(() => {
      if (trigger !== 'click') return;

      const closePopover = () => {
        setVisible(false);

        if (clickOutSideClb) {
          clickOutSideClb();
        }
      };

      const handleClickOutside = (event: MouseEvent) => {
        const currentVisible = visibleRef.current;

        if (!currentVisible) {
          return;
        }

        if (triggerRef.current && triggerRef.current.contains(event.target as Node)) {
          return;
        }

        const timeSinceOpen = Date.now() - openTimeRef.current;

        if (timeSinceOpen < 200) {
          return;
        }

        if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
          closePopover();
        }
      };

      const handleScroll = (event: Event) => {
        const currentVisible = visibleRef.current;

        if (!currentVisible) {
          return;
        }

        const timeSinceOpen = Date.now() - openTimeRef.current;

        if (timeSinceOpen < 200) {
          return;
        }

        if (!popoverRef.current || !triggerRef.current) {
          return;
        }

        const target = event.target as Node;

        if (target && popoverRef.current.contains(target)) {
          return;
        }

        const activeElement = document.activeElement;
        const isInputFocused =
          activeElement &&
          popoverRef.current.contains(activeElement) &&
          (activeElement.tagName === 'INPUT' ||
            activeElement.tagName === 'TEXTAREA' ||
            (activeElement instanceof HTMLElement && activeElement.isContentEditable));

        if (isInputFocused) {
          return;
        }

        closePopover();
      };

      if (visible) {
        const clickTimeout = requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            document.addEventListener('click', handleClickOutside);
            window.addEventListener('scroll', handleScroll, { passive: true });
            document.addEventListener('scroll', handleScroll, { passive: true, capture: true });
          });
        });

        return () => {
          cancelAnimationFrame(clickTimeout);
          document.removeEventListener('click', handleClickOutside);
          window.removeEventListener('scroll', handleScroll);
          document.removeEventListener('scroll', handleScroll, {
            capture: true,
          } as EventListenerOptions);
        };
      }
    }, [visible, trigger, clickOutSideClb, setVisible]);

    const calculatePopoverPosition = useCallback(() => {
      if (!triggerRef.current || !popoverRef.current) return;

      const triggerRect = triggerRef.current.getBoundingClientRect();
      const popoverRect = popoverRef.current.getBoundingClientRect();
      const popoverWidth = popoverRect.width || popoverRef.current.offsetWidth;
      const popoverHeight = popoverRect.height || popoverRef.current.offsetHeight;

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
        triggerRect.left + triggerRect.width / 2 - popoverWidth / 2;

      const calculateVerticalCenter = (): number =>
        triggerRect.top + triggerRect.height / 2 - popoverHeight / 2;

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
        case 'bottomRight':
          calculatedStyle = {
            ...baseStyle,
            top: Math.min(viewportHeight - popoverHeight - offset, triggerRect.bottom + offset),
            left: Math.max(
              offset,
              Math.min(viewportWidth - popoverWidth - offset, triggerRect.left),
            ),
          };
          break;
        case 'bottomLeft':
          calculatedStyle = {
            ...baseStyle,
            top: Math.min(viewportHeight - popoverHeight - offset, triggerRect.bottom + offset),
            left: Math.max(
              offset,
              Math.min(viewportWidth - popoverWidth - offset, triggerRect.right - popoverWidth),
            ),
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
    }, [placement, offset, shiftX, shiftY, style, zIndex]);

    useEffect(() => {
      if (visible) {
        setIsPositionCalculated(false);
        const rafTimer = requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            calculatePopoverPosition();
            setIsPositionCalculated(true);
          });
        });

        return () => {
          cancelAnimationFrame(rafTimer);
        };
      }
 
        setIsPositionCalculated(false);
      
    }, [visible, calculatePopoverPosition]);

    useEffect(() => {
      if (visible) {
        const handleResize = () => {
          calculatePopoverPosition();
        };

        window.addEventListener('resize', handleResize);

        return () => window.removeEventListener('resize', handleResize);
      }
    }, [visible, calculatePopoverPosition]);

    const portalRoot = document.body;

    const popoverClasses = [
      'popover-content',
      `popover-${adjustedPlacement}`,
      dark ? 'dark' : '',
      portalClassName,
    ]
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
              style={{
                ...popoverStyle,
                visibility: isPositionCalculated ? 'visible' : 'hidden',
                opacity: isPositionCalculated ? undefined : 0,
                pointerEvents: isPositionCalculated ? undefined : 'none',
                animation: isPositionCalculated ? undefined : 'none',
              }}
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

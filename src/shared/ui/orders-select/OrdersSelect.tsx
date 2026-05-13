import { useState, useRef, useEffect, useId, useCallback } from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import DownIcon from '@/icons/DownIcon';

interface OrdersSelectProps<T extends string> {
  options: readonly T[];
  defaultValue?: T;
  onChange?: (value: T) => void;
  className?: string;
  renderLabel?: (value: T) => React.ReactNode;
}

export const OrdersSelect = <T extends string>({
  options,
  defaultValue,
  onChange,
  className,
  renderLabel,
}: OrdersSelectProps<T>) => {
  const [selectedValue, setSelectedValue] = useState<T>(() => (defaultValue ?? options[0]) as T);
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();
  const triggerId = useId();

  const handleSelect = useCallback(
    (option: T) => {
      setSelectedValue(option);
      setIsOpen(false);
      onChange?.(option);
      triggerRef.current?.focus();
    },
    [onChange],
  );

  const updateDropdownPosition = useCallback(() => {
    if (!triggerRef.current) return;

    const rect = triggerRef.current.getBoundingClientRect();

    setDropdownPosition({
      top: rect.bottom + 4,
      left: rect.left + rect.width / 2,
    });
  }, []);

  useEffect(() => {
    if (isOpen) {
      updateDropdownPosition();
      setHighlightedIndex(options.indexOf(selectedValue));
    } else {
      setHighlightedIndex(-1);
    }
  }, [isOpen, options, selectedValue, updateDropdownPosition]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const isClickInside =
        (dropdownRef.current && dropdownRef.current.contains(target)) ||
        (triggerRef.current && triggerRef.current.contains(target)) ||
        target.closest('[data-dropdown-menu]');

      if (!isClickInside) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  useEffect(() => {
    if (defaultValue !== undefined) {
      setSelectedValue(defaultValue);
    }
  }, [defaultValue]);

  useEffect(() => {
    if (isOpen) {
      window.addEventListener('scroll', updateDropdownPosition, true);
      window.addEventListener('resize', updateDropdownPosition);
    }

    return () => {
      window.removeEventListener('scroll', updateDropdownPosition, true);
      window.removeEventListener('resize', updateDropdownPosition);
    };
  }, [isOpen, updateDropdownPosition]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
          if (document.activeElement === triggerRef.current) {
            e.preventDefault();
            setIsOpen(true);
          }
        }

        return;
      }

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setHighlightedIndex((prev) => (prev < options.length - 1 ? prev + 1 : prev));
          break;
        case 'ArrowUp':
          e.preventDefault();
          setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : prev));
          break;
        case 'Home':
          e.preventDefault();
          setHighlightedIndex(0);
          break;
        case 'End':
          e.preventDefault();
          setHighlightedIndex(options.length - 1);
          break;
        case 'Enter':
          e.preventDefault();

          if (highlightedIndex >= 0 && highlightedIndex < options.length) {
            handleSelect(options[highlightedIndex]);
          }

          break;
        case 'Escape':
          e.preventDefault();
          setIsOpen(false);
          triggerRef.current?.focus();
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, highlightedIndex, options, handleSelect]);

  return (
    <>
      <div className={clsx('w-full flex items-center justify-center', className)} ref={dropdownRef}>
        <div className="relative w-full">
          <div
            ref={triggerRef}
            id={triggerId}
            role="combobox"
            aria-expanded={isOpen}
            aria-haspopup="listbox"
            aria-controls={listboxId}
            aria-label="Выбор заказа"
            tabIndex={0}
            className="box-border h-8.75 w-full min-h-8.75 pl-4 pr-2 text-sm font-medium bg-white outline-none cursor-pointer transition-colors text-left flex items-center justify-between gap-1.5"
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen(!isOpen);
            }}
          >
            <span className="block max-w-64.75 truncate">
              {renderLabel ? renderLabel(selectedValue) : selectedValue}
            </span>
            <DownIcon
              className={clsx('transition-transform duration-200 ease-in-out', {
                'rotate-180': isOpen,
                'rotate-0': !isOpen,
              })}
            />
          </div>
        </div>
      </div>

      {isOpen &&
        createPortal(
          <div
            data-dropdown-menu
            className="fixed -translate-x-1/2 bg-white p-2 shadow-lg border border-gray-200 max-w-64.75 max-h-48.25 overflow-auto font-sans text-sm font-normal leading-[120%] z-[9999] rounded-lg"
            style={{
              top: `${dropdownPosition.top}px`,
              left: `${dropdownPosition.left}px`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div id={listboxId} role="listbox" aria-labelledby={triggerId} tabIndex={-1}>
              {options.map((option, index) => (
                <div
                  key={option}
                  role="option"
                  aria-selected={selectedValue === option}
                  className={clsx(
                    'px-4 py-2 cursor-pointer transition-colors rounded-lg',
                    selectedValue === option && 'text-primary-700',
                    selectedValue !== option && 'text-black hover:bg-primary-500/20',
                    highlightedIndex === index && 'bg-primary-500/20',
                  )}
                  onClick={() => handleSelect(option)}
                  onMouseEnter={() => setHighlightedIndex(index)}
                >
                  {renderLabel ? renderLabel(option) : option}
                </div>
              ))}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
};

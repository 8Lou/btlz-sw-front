import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import DownIcon from '@/icons/DownIcon';

interface OrdersSelectProps {
  options: string[];
  defaultValue?: string;
  onChange?: (value: string) => void;
  className?: string;
}

export function OrdersSelect({
  options,
  defaultValue,
  onChange,
  className,
}: OrdersSelectProps) {
  const [selectedValue, setSelectedValue] = useState(defaultValue || options[0]);
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const dropdownWidth = 160;
      setDropdownPosition({
        top: rect.bottom + 4,
        left: rect.left + rect.width / 2 - dropdownWidth / 2,
      });
    }
  }, [isOpen]);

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
    const handleScroll = () => {
      if (isOpen) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      window.addEventListener('scroll', handleScroll, true);
    }

    return () => window.removeEventListener('scroll', handleScroll, true);
  }, [isOpen]);

  const handleSelect = (option: string) => {
    setSelectedValue(option);
    setIsOpen(false);
    onChange?.(option);
  };

  return (
    <>
      <div className={clsx('w-full flex items-center justify-center', className)} ref={dropdownRef}>
        <div className="relative w-full">
          <div
            ref={triggerRef}
            className="w-full h-7.25 px-4 text-sm font-medium bg-white outline-none cursor-pointer transition-colors text-left flex items-center justify-between gap-1.5"
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen(!isOpen);
            }}
          >
            <span>{selectedValue}</span>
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
            className="fixed bg-white p-2 shadow-lg overflow-hidden border border-gray-200 w-40 h-39 font-sans text-sm font-normal leading-[120%] z-[9999] rounded-lg"
            style={{
              top: `${dropdownPosition.top}px`,
              left: `${dropdownPosition.left}px`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              {options.map((option) => (
                <div
                  key={option}
                  className={clsx('px-4 py-2 cursor-pointer transition-colors', {
                    'text-[#5911B7]': selectedValue === option,
                    'text-black': selectedValue !== option,
                  })}
                  onMouseEnter={(e) => {
                    if (selectedValue !== option) {
                      e.currentTarget.style.backgroundColor = '#ECECF08A';
                      e.currentTarget.style.borderRadius = '8px';
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.borderRadius = '0px';
                  }}
                  onClick={() => handleSelect(option)}
                >
                  {option}
                </div>
              ))}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

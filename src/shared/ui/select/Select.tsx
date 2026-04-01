import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import DownIcon from '@/icons/DownIcon';
import styles from './Select.module.scss';
import clsx from 'clsx';

interface SelectTheme {
  dropdown?: string;
}

interface SelectProps {
  label?: string;
  theme?: SelectTheme;
  className?: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  renderOption?: (value: string) => string;
  variant?: 'default' | 'default-active';
  size?: 'lg' | 'md' | 'sm';
  disabled?: boolean;
  width?: number | string;
  isLoading?: boolean;
  hasError?: boolean;
  style?: React.CSSProperties;
}

export function Select({
  label,
  value,
  onChange,
  options,
  placeholder = 'Выбрать',
  renderOption = (val) => val,
  variant = 'default-active',
  size = 'md',
  disabled = false,
  width,
  className,
  theme: classNames,
  isLoading = false,
  hasError = false,
  style,
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0, width: 0 });
  const [isMounted, setIsMounted] = useState(false);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleSelect = (val: string) => {
    onChange(val);
    setIsOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      const isOutsideTrigger = triggerRef.current && !triggerRef.current.contains(target);
      const isOutsideDropdown = dropdownRef.current && !dropdownRef.current.contains(target);

      if (isOutsideTrigger && isOutsideDropdown) {
        setIsOpen(false);
      }
    };

    const updatePosition = () => {
      if (triggerRef.current && isOpen) {
        const rect = triggerRef.current.getBoundingClientRect();
        setPosition({
          top: rect.bottom + window.scrollY + 8,
          left: rect.left + window.scrollX,
          width: rect.width,
        });
      }
    };

    if (isOpen) {
      updatePosition();
      document.addEventListener('mousedown', handleClickOutside);
      window.addEventListener('resize', updatePosition);
      window.addEventListener('scroll', updatePosition, true);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isOpen]);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const getVariantClass = () => {
    return variant === 'default-active' ? styles.defaultActive : styles.default;
  };

  const getDropdownVariantClass = () => {
    return variant === 'default-active' ? styles.dropdownDefaultActive : styles.dropdownDefault;
  };

  const getSizeClass = () => {
    return size === 'sm' ? styles.sm : size === 'lg' ? styles.lg : styles.md;
  };

  const getOptionSizeClass = () => {
    return size === 'sm' ? styles.optionSm : size === 'lg' ? styles.optionLg : styles.optionMd;
  };

  const getDropdownTextSizeClass = () => {
    return size === 'sm'
      ? styles.dropdownTextSm
      : size === 'lg'
        ? styles.dropdownTextLg
        : styles.dropdownTextMd;
  };

  const getWidthClass = () => {
    if (width === undefined) return '';

    if (typeof width === 'number') {
      const widthMap: Record<number, string> = {
        80: styles.width80,
        120: styles.width120,
        128: styles.width128,
        136: styles.width136,
        160: styles.width160,
        180: styles.width180,
        190: styles.width190,
        200: styles.width200,
        220: styles.width220,
        240: styles.width240,
        250: styles.width250,
        260: styles.width260,
        280: styles.width280,
      };
      return widthMap[width] || styles.width200;
    }

    return styles.width200;
  };

  const dropdownContent = isOpen && isMounted && (
    <div
      ref={dropdownRef}
      className={clsx(
        styles.dropdown,
        getDropdownVariantClass(),
        getDropdownTextSizeClass(),
        classNames?.dropdown,
      )}
      style={{
        position: 'fixed',
        top: `${position.top}px`,
        left: `${position.left}px`,
        minWidth: `${position.width}px`,
        width: `${position.width}px`,
        zIndex: 10001,
      }}
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
    >
      {isLoading ? (
        <div className={`${styles.emptyState} ${getOptionSizeClass()}`}>Загрузка...</div>
      ) : hasError ? (
        <div className={`${styles.emptyState} ${getOptionSizeClass()}`}>Ошибка данных</div>
      ) : options.length === 0 ? (
        <div className={`${styles.emptyState} ${getOptionSizeClass()}`}>Нет данных</div>
      ) : (
        <ul
          className={`${styles.dropdownList} ${getDropdownVariantClass()} ${getDropdownTextSizeClass()}`}
        >
          {options.map((id, index) => (
            <li key={`${id}-${index}`}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (!disabled) {
                    handleSelect(id);
                  }
                }}
                disabled={disabled}
                className={`${styles.option} ${getOptionSizeClass()}`}
              >
                {renderOption(id)}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  return (
    <div className={`${styles.select} ${className || ''}`} style={style}>
      {label && <label className={styles.label}>{label}</label>}

      <button
        ref={triggerRef}
        type="button"
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        disabled={disabled}
        className={`${styles.trigger} ${getVariantClass()} ${getSizeClass()} ${getWidthClass()}`}
      >
        <span className={styles.valueText}>{value ? renderOption(value) : placeholder}</span>
        <DownIcon className={`${styles.icon} ${isOpen ? styles.rotated : ''}`} />
      </button>

      {isMounted &&
        typeof document !== 'undefined' &&
        dropdownContent &&
        createPortal(dropdownContent, document.body)}
    </div>
  );
}

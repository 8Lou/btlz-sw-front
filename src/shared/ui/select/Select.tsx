import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import DownIcon from '../../../../public/images/icons/DownIcon';
import styles from './Select.module.scss';

interface SelectProps {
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
  isLoading = false,
  hasError = false,
  style,
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0, width: 0 });
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleSelect = (val: string) => {
    onChange(val);
    setIsOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const updatePosition = () => {
      if (buttonRef.current && isOpen) {
        const rect = buttonRef.current.getBoundingClientRect();
        setPosition({
          top: rect.bottom + window.scrollY + 8,
          left: rect.left + window.scrollX,
          width: rect.width,
        });
      }
    };

    updatePosition();
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isOpen]);

  const getVariantClass = () => {
    switch (variant) {
      case 'default-active':
        return styles.defaultActive;
      case 'default':
      default:
        return styles.default;
    }
  };

  const getDropdownVariantClass = () => {
    switch (variant) {
      case 'default-active':
        return styles.dropdownDefaultActive;
      case 'default':
      default:
        return styles.dropdownDefault;
    }
  };

  const getSizeClass = () => {
    switch (size) {
      case 'sm':
        return styles.sm;
      case 'lg':
        return styles.lg;
      case 'md':
      default:
        return styles.md;
    }
  };

  const getOptionSizeClass = () => {
    switch (size) {
      case 'sm':
        return styles.optionSm;
      case 'lg':
        return styles.optionLg;
      case 'md':
      default:
        return styles.optionMd;
    }
  };

  const getDropdownTextSizeClass = () => {
    switch (size) {
      case 'sm':
        return styles.dropdownTextSm;
      case 'lg':
        return styles.dropdownTextLg;
      case 'md':
      default:
        return styles.dropdownTextMd;
    }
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
        260: styles.width260,
        280: styles.width280,
      };
      return widthMap[width] || styles.width200;
    }

    return styles.width200;
  };

  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const dropdownContent = isOpen && isMounted && (
    <div
      ref={ref}
      className={`${styles.dropdown} ${getDropdownVariantClass()} ${getDropdownTextSizeClass()}`}
      style={{ position: 'fixed', top: `${position.top}px`, left: `${position.left}px`, width: `${position.width}px`, zIndex: 9999 }}
    >
      {isLoading ? (
        <div className={`${styles.emptyState} ${getOptionSizeClass()}`}>
          Загрузка...
        </div>
      ) : hasError ? (
        <div className={`${styles.emptyState} ${getOptionSizeClass()}`}>
          Ошибка данных
        </div>
      ) : options.length === 0 ? (
        <div className={`${styles.emptyState} ${getOptionSizeClass()}`}>
          Нет данных
        </div>
      ) : (
        <ul
          className={`${styles.dropdownList} ${getDropdownVariantClass()} ${getDropdownTextSizeClass()}`}
        >
          {options.map((id, index) => (
            <li key={`${id}-${index}`}>
              <button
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
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        className={`${styles.trigger} ${getVariantClass()} ${getSizeClass()} ${getWidthClass()}`}
      >
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>{renderOption(value) || placeholder}</span>
        <DownIcon
          className={`${styles.icon} ${isOpen ? styles.rotated : ''}`}
        />
      </button>

      {isMounted && typeof document !== 'undefined' && dropdownContent && createPortal(dropdownContent, document.body)}
    </div>
  );
}

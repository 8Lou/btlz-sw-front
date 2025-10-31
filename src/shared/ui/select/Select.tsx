import { CSSProperties, useEffect, useRef, useState } from 'react';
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
  style?: CSSProperties;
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
  style = {},
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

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

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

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

  return (
    <div style={{ ...style }} ref={ref} className={`${styles.select} ${className || ''}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        className={`${styles.trigger} ${getVariantClass()} ${getSizeClass()} ${getWidthClass()}`}
      >
        {renderOption(value) || placeholder}
        <DownIcon
          className={`${styles.icon} ${isOpen ? styles.rotated : ''}`}
        />
      </button>

      {isOpen && (
        <div
          className={`${styles.dropdown} ${getDropdownVariantClass()} ${getDropdownTextSizeClass()}`}
        >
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
        </div>
      )}
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import DownIcon from '@/icons/DownIcon';
import styles from './Select.module.scss';
import { SelectVariant } from './selectVariant';
import { Property } from 'csstype';
import TextAlign = Property.TextAlign;

interface OptionObject {
  title: string;
  value: string;
}

interface SelectProps<T> {
  className?: string;
  value: string;
  onChange: (value: string) => void;
  options: T[];
  renderOption?: (option: T) => string;
  placeholder?: string;
  variant?: SelectVariant;
  size?: 'lg' | 'md' | 'sm';
  disabled?: boolean;
  width?: number | string;
  isLoading?: boolean;
  hasError?: boolean;
  style?: React.CSSProperties;
  noPortal?: boolean;
  isObject?: boolean;
  textAlign?: TextAlign;
}
// момент для улучшения:  если isObject уже true, то и opt должен по типу обязательно быть объектом
// - то есть проверка isOptionObject(opt) окажется лишней. Вероятно можно будет убрать эту проверку и упростить код.
function isOptionObject(option: unknown): option is OptionObject {
  return !!option && typeof option === 'object' && 'value' in option && 'title' in option;
}

export function Select<T>(props: SelectProps<T>) {
  const {
    value,
    onChange,
    options,
    placeholder = 'Выбрать',
    renderOption,
    variant = SelectVariant.DefaultActive,
    size = 'md',
    disabled = false,
    width,
    className,
    isLoading = false,
    hasError = false,
    style,
    noPortal = false,
    isObject = false,
    textAlign = 'center',
  } = props;

  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0, width: 0 });
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const defaultRenderOption = (option: T): string => {
    if (isOptionObject(option)) return option.title;

    if (typeof option === 'string') return option;

    return '';
  };

  const handleSelect = (selected: T) => {
    const val = isOptionObject(selected) ? selected.value : (selected as unknown as string);

    onChange(val);
    setIsOpen(false);
  };

  const displayValue = (): string => {
    if (isObject) {
      const selected = (options as unknown as OptionObject[]).find((opt) => opt.value === value);

      return selected ? selected.title : placeholder;
    }

    return value || placeholder;
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (buttonRef.current?.contains(event.target as Node)) return;

      event.stopPropagation();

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
      case SelectVariant.DefaultActive:
        return styles.defaultActive;
      case SelectVariant.Default:
      default:
        return styles.default;
    }
  };

  const getDropdownVariantClass = () => {
    switch (variant) {
      case SelectVariant.AccentEmphasized:
        return styles.dropdownAccentEmphasized;
      case SelectVariant.DefaultActive:
        return styles.dropdownDefaultActive;
      case SelectVariant.Default:
      default:
        return styles.dropdownDefault;
    }
  };

  const getDropdownListClass = () => {
    if (variant === SelectVariant.AccentEmphasized) {
      return `${styles.dropdownList} ${styles.dropdownListAccentEmphasized}`;
    }

    return `${styles.dropdownList} ${getDropdownVariantClass()}`;
  };

  const isOptionSelected = (opt: T): boolean => {
    if (isObject) {
      return isOptionObject(opt) && opt.value === value;
    }

    return opt === value;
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
      style={{
        position: 'fixed',
        top: `${position.top}px`,
        left: `${position.left}px`,
        width: `${position.width}px`,
        zIndex: 9999,
      }}
    >
      {isLoading ? (
        <div className={`${styles.emptyState} ${getOptionSizeClass()}`}>Загрузка...</div>
      ) : hasError ? (
        <div className={`${styles.emptyState} ${getOptionSizeClass()}`}>Ошибка данных</div>
      ) : options.length === 0 ? (
        <div className={`${styles.emptyState} ${getOptionSizeClass()}`}>Нет данных</div>
      ) : (
        <ul className={`${getDropdownListClass()} ${getDropdownTextSizeClass()}`}>
          {options.map((opt, index) => {
            const key = isOptionObject(opt) ? opt.value : (opt as unknown as string);

            return (
              <li key={`${key}-${index}`}>
                <button
                  type="button"
                  disabled={disabled}
                  className={clsx(
                    styles.option,
                    getOptionSizeClass(),
                    variant === SelectVariant.AccentEmphasized && [
                      styles.optionAccentEmphasized,
                      isOptionSelected(opt) && styles.optionAccentEmphasizedSelected,
                    ],
                  )}
                  onClick={(e) => {
                    e.stopPropagation();

                    if (!disabled) handleSelect(opt);
                  }}
                >
                  {renderOption ? renderOption(opt) : defaultRenderOption(opt)}
                </button>
              </li>
            );
          })}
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
        <span
          style={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            flex: 1,
            textAlign,
          }}
        >
          {renderOption
            ? renderOption(
                options.find((opt) =>
                  isObject
                    ? isOptionObject(opt) && opt.value === value
                    : (opt as unknown as string) === value,
                ) || (value as unknown as T),
              )
            : displayValue()}
        </span>
        <DownIcon className={`${styles.icon} ${isOpen ? styles.rotated : ''}`} />
      </button>
      {isMounted &&
        typeof document !== 'undefined' &&
        dropdownContent &&
        (noPortal ? dropdownContent : createPortal(dropdownContent, document.body))}
    </div>
  );
}

export { SelectVariant };

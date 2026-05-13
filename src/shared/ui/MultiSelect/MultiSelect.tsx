import { CSSProperties, useEffect, useRef, useState } from 'react';
import DownIcon from '@/icons/DownIcon';
import selectStyles from '../select/Select.module.scss';
import multiSelectStyles from './MultiSelect.module.scss';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import Button from '@/shared/ui/button/Button';
import { SelectVariant } from '@/shared/ui/select-progressive/selectVariant';

interface SelectProps {
  className?: string;
  options: string[];
  placeholder?: string;
  renderOption?: (value: string) => string;
  variant?: SelectVariant;
  size?: 'lg' | 'md' | 'sm';
  disabled?: boolean;
  width?: number | string;
  style?: CSSProperties;
  onSave: (value: string[]) => void;
  onCancel?: () => void;
  value: string[];
}

export const MultiSelect = ({
  options,
  placeholder = 'Выбрать',
  renderOption = (val) => val,
  variant = SelectVariant.DefaultActive,
  size = 'md',
  disabled = false,
  width,
  className,
  style = {},
  onSave,
  onCancel,
  value,
}: SelectProps & { dropDownMenuHeight?: number }) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  const handleSelect = (val: string) => {
    if (selectedItems.includes(val)) {
      setSelectedItems(selectedItems.filter((v) => v !== val));
    } else {
      setSelectedItems([...selectedItems, val]);
    }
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
      case SelectVariant.DefaultActive:
        return selectStyles.defaultActive;
      case SelectVariant.Default:
      default:
        return selectStyles.default;
    }
  };

  const getDropdownVariantClass = () => {
    switch (variant) {
      case SelectVariant.AccentEmphasized:
        return multiSelectStyles.dropdownAccentEmphasized;
      case SelectVariant.DefaultActive:
        return selectStyles.dropdownDefaultActive;
      case SelectVariant.Default:
      default:
        return selectStyles.dropdownDefault;
    }
  };

  const getDropdownListClassName = () => {
    const base = `${multiSelectStyles.dropdownList} ${getDropdownTextSizeClass()}`;

    if (variant === SelectVariant.AccentEmphasized) {
      return `${base} ${multiSelectStyles.dropdownListAccentEmphasized}`;
    }

    return `${base} ${getDropdownVariantClass()}`;
  };

  const getSizeClass = () => {
    switch (size) {
      case 'sm':
        return selectStyles.sm;
      case 'lg':
        return selectStyles.lg;
      case 'md':
      default:
        return selectStyles.md;
    }
  };

  const getOptionSizeClass = () => {
    switch (size) {
      case 'sm':
        return selectStyles.optionSm;
      case 'lg':
        return selectStyles.optionLg;
      case 'md':
      default:
        return selectStyles.optionMd;
    }
  };

  const getDropdownTextSizeClass = () => {
    switch (size) {
      case 'sm':
        return selectStyles.dropdownTextSm;
      case 'lg':
        return selectStyles.dropdownTextLg;
      case 'md':
      default:
        return selectStyles.dropdownTextMd;
    }
  };

  const getWidthClass = () => {
    if (width === undefined) return '';

    if (typeof width === 'number') {
      const widthMap: Record<number, string> = {
        80: selectStyles.width80,
        120: selectStyles.width120,
        128: selectStyles.width128,
        136: selectStyles.width136,
        160: selectStyles.width160,
        180: selectStyles.width180,
        190: selectStyles.width190,
        200: selectStyles.width200,
        220: selectStyles.width220,
        240: selectStyles.width240,
        260: selectStyles.width260,
        280: selectStyles.width280,
      };

      return widthMap[width] || selectStyles.width200;
    }

    return selectStyles.width200;
  };

  const onSaveHandler = () => {
    onSave(selectedItems);
    setIsOpen(false);
  };

  const onCancelHandler = () => {
    if (onCancel) {
      onCancel();
    }

    setIsOpen(false);
  };

  const selectAll = () => {
    if (selectedItems.length === 0) {
      setSelectedItems(options);

      return;
    }

    if (selectedItems.length !== options.length) {
      setSelectedItems([]);

      return;
    }

    if (selectedItems.length === options.length) {
      setSelectedItems([]);
      
    }
  };

  useEffect(() => {
    setSelectedItems(options.filter((v) => value.includes(v)));
  }, [value, options]);

  useEffect(() => {
    setSelectedItems(options.filter((v) => value.includes(v)));
  }, [options, value, isOpen]);

  return (
    <div style={{ ...style }} ref={ref} className={`${selectStyles.select} ${className || ''}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        className={`${selectStyles.trigger} ${getVariantClass()} ${getSizeClass()} ${getWidthClass()}`}
      >
        {placeholder}
        <DownIcon className={`${selectStyles.icon} ${isOpen ? selectStyles.rotated : ''}`} />
      </button>

      {isOpen && (
        <div
          className={`${multiSelectStyles.dropdown} ${getDropdownVariantClass()} ${getDropdownTextSizeClass()}`}
        >
          <ul className={getDropdownListClassName()}>
            <li
              className={`${getOptionSizeClass()} ${selectedItems.length === 0 ? multiSelectStyles.active : ''}`}
              onClick={selectAll}
            >
              <Checkbox
                checked={selectedItems.length === 0}
                className={multiSelectStyles.checkBox}
                onChange={selectAll}
              />
              <div className={multiSelectStyles.optionText}>{placeholder}</div>
            </li>
            {options.map((id, index) => (
              <li
                key={`${id}-${index}`}
                className={
                  !selectedItems.includes(id) ? multiSelectStyles.active : multiSelectStyles.option
                }
                onClick={() => handleSelect(id)}
              >
                <Checkbox
                  checked={!selectedItems.includes(id)}
                  className={multiSelectStyles.checkBox}
                  onChange={() => handleSelect(id)}
                />
                <div className={multiSelectStyles.optionText}>{renderOption(id)}</div>
              </li>
            ))}
          </ul>
          <div className={multiSelectStyles.footer}>
            <Button size="sm" onClick={onSaveHandler} variant="primary">
              Сохранить
            </Button>
            <Button size="sm" onClick={onCancelHandler} variant="outline">
              Отменить
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Input from '@/shared/ui/input/Input';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import SearchIcon from '@/icons/SearchIcon';
import styles from './DropdownMenu.module.scss';
import { Select } from '@/shared/ui/select/Select';
import Button from '@/shared/ui/button/Button';

export const DropdownMenu = ({
  options,
  selectedValues,
  onApply,
  searchPlaceholder,
  selectAllLabel = 'Выбрать все',
  selectVisible,
  onClose,
  allOptionValue = 'Все',
}: {
  options: string[];
  selectedValues: string[];
  onApply: (values: string[]) => void;
  searchPlaceholder: string;
  selectAllLabel?: string;
  selectVisible?: boolean;
  onClose?: () => void;
  allOptionValue?: string;
}) => {
  const [searchValue, setSearchValue] = useState('');
  const [tempSelected, setTempSelected] = useState<string[]>(selectedValues);

  useEffect(() => {
    setTempSelected(selectedValues);
  }, [selectedValues]);

  const hasAllOption = allOptionValue ? options.includes(allOptionValue) : false;

  const filteredOptions = useMemo(() => {
    const q = searchValue.toLowerCase();

    return options.filter((option) => option.toLowerCase().includes(q));
  }, [options, searchValue]);

  const handleToggle = (value: string) => {
    if (hasAllOption && allOptionValue && value === allOptionValue) {
      setTempSelected((prev) => (prev.includes(allOptionValue) ? [] : [allOptionValue]));

      return;
    }

    setTempSelected((prev) => {
      const next = hasAllOption && allOptionValue ? prev.filter((v) => v !== allOptionValue) : prev;

      return next.includes(value) ? next.filter((v) => v !== value) : [...next, value];
    });
  };

  const handleSelectAll = () => {
    if (hasAllOption && allOptionValue) {
      setTempSelected((prev) => (prev.includes(allOptionValue) ? [] : [allOptionValue]));

      return;
    }

    setTempSelected((prev) => (prev.length === filteredOptions.length ? [] : [...filteredOptions]));
  };

  const handleApply = () => {
    onApply(tempSelected);
    onClose?.();
  };

  const handleReset = () => {
    setTempSelected(selectedValues);
  };

  const isAllSelected =
    hasAllOption && allOptionValue
      ? tempSelected.includes(allOptionValue)
      : filteredOptions.length > 0 && tempSelected.length === filteredOptions.length;

  return (
    <div className={styles.dropdownMenu}>
      <div className={styles.searchWrapper}>
        <Input
          prefixIcon={<SearchIcon />}
          placeholder={searchPlaceholder}
          onChange={(e) => setSearchValue(e.target.value)}
        />
      </div>
      {selectVisible && (
        <div className={styles.searchWrapper}>
          <Select
            value="Все добавленные разделы"
            onChange={() => {}}
            options={['Все добавленные разделы"']}
          />
        </div>
      )}
      <div className={styles.optionsList}>
        {filteredOptions.map((option, index) => (
          <div
            key={`${option}-${index}`}
            className={styles.optionItem}
            onClick={() => handleToggle(option)}
          >
            <Checkbox
              size="sm"
              checked={tempSelected.includes(option)}
              onChange={() => handleToggle(option)}
            />
            <span className={styles.optionText}>{option}</span>
          </div>
        ))}
      </div>
      <div className={styles.optionItemAll}>
        <Checkbox
          size="sm"
          checked={isAllSelected}
          indeterminate={!isAllSelected}
          onChange={handleSelectAll}
        />
        <span className={styles.optionText}>{selectAllLabel}</span>
      </div>
      <div className={styles.dropdownFooter}>
        <Button onClick={handleApply} variant="primary">
          Применить
        </Button>
        <Button onClick={handleReset} variant="outline">
          Сбросить
        </Button>
      </div>
    </div>
  );
};

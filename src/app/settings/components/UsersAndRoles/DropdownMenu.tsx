'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Input from '@/shared/ui/input/Input';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import SearchIcon from '@/public/images/icons/SearchIcon';
import styles from './DropdownMenu.module.scss';
import { Select } from '@/shared/ui/select/Select';
import Button from '@/shared/ui/button/Button';

export const DropdownMenu = ({
  options,
  selectedValues,
  onApply,
  onReset,
  searchPlaceholder,
  selectAllLabel = 'Выбрать все',
  selectVisible,
  onClose,
}: {
  options: string[];
  selectedValues: string[];
  onApply: (values: string[]) => void;
  onReset: () => void;
  searchPlaceholder: string;
  selectAllLabel?: string;
  selectVisible?: boolean;
  onClose?: () => void;
}) => {
  const [searchValue, setSearchValue] = useState('');
  const [tempSelected, setTempSelected] = useState<string[]>(selectedValues);

  useEffect(() => {
    setTempSelected(selectedValues);
  }, [selectedValues]);

  const hasAllOption = options.includes('Все');
  const filteredOptions = useMemo(() => {
    return options.filter((option) => option.toLowerCase().includes(searchValue.toLowerCase()));
  }, [options, searchValue]);

  const handleToggle = (value: string) => {
    if (value === 'Все') {
      if (tempSelected.includes('Все')) {
        setTempSelected([]);
      } else {
        setTempSelected(['Все']);
      }
    } else {
      const newSelected = tempSelected.filter((v) => v !== 'Все');
      if (newSelected.includes(value)) {
        setTempSelected(newSelected.filter((v) => v !== value));
      } else {
        setTempSelected([...newSelected, value]);
      }
    }
  };

  const handleSelectAll = () => {
    if (hasAllOption) {
      if (tempSelected.includes('Все')) {
        setTempSelected([]);
      } else {
        setTempSelected(['Все']);
      }
    } else {
      if (tempSelected.length === filteredOptions.length) {
        setTempSelected([]);
      } else {
        setTempSelected([...filteredOptions]);
      }
    }
  };

  const handleApply = () => {
    onApply(tempSelected);
    onClose?.();
  };

  const handleReset = () => {
    setTempSelected([]);
    onReset();
  };

  const isAllSelected = hasAllOption
    ? tempSelected.includes('Все')
    : filteredOptions.length > 0 && tempSelected.length === filteredOptions.length;

  return (
    <div className={styles.dropdownMenu}>
      <div className={styles.searchWrapper}>
        <div className={styles.searchIcon}>
          <SearchIcon />
        </div>
        <Input
          placeholder={searchPlaceholder}
          style={{ height: 32, paddingLeft: 28 }}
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

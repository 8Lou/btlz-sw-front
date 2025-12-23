import React, { useCallback, useMemo } from 'react';
import { ChipsWithOverflow } from './ChipsWithOverflow';
import { DropdownMenu } from '@/shared/ui/dropdown-menu';
import { DropdownCell } from '@/shared/ui/dropdown-cell';
import styles from './UsersAndRoles.module.scss';

export type DropdownCellProps = {
  selectedValues: string[];
  options: string[];
  placeholder: string;
  onApply: (values: string[]) => void;
  selectVisible?: boolean;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  formatDisplayValue: (values: string[], maxVisible?: number) => string;
  popoverPosition?: 'top' | 'bottom' | 'left' | 'right';
  popoverOffset?: number;
  popoverAlign?: 'start' | 'center' | 'end';
  popoverOffsetX?: number;
  popoverOffsetY?: number;
};

export const DropdownCellInner = React.memo(
  ({
    selectedValues,
    options,
    placeholder,
    onApply,
    selectVisible,
    isOpen,
    onToggle,
    onClose,
    formatDisplayValue,
    popoverPosition,
    popoverOffset,
    popoverAlign,
    popoverOffsetX,
    popoverOffsetY,
  }: DropdownCellProps) => {
    const handleApply = useCallback(
      (values: string[]) => {
        onApply(values);
        onClose();
      },
      [onApply, onClose],
    );

    const content = useMemo(
      () => (
        <DropdownMenu
          options={options}
          selectedValues={selectedValues}
          onApply={handleApply}
          searchPlaceholder={placeholder}
          selectVisible={selectVisible}
          onClose={onClose}
        />
      ),
      [options, selectedValues, handleApply, placeholder, selectVisible, onClose],
    );

    return (
      <DropdownCell
        isOpen={isOpen}
        onClose={onClose}
        onToggle={onToggle}
        position={popoverPosition ?? 'bottom'}
        offset={popoverOffset ?? 17}
        align={popoverAlign}
        offsetX={popoverOffsetX}
        offsetY={popoverOffsetY}
        content={content}
        triggerClassName={styles.popoverTrigger}
        clickAreaClassName={styles.dropdownTriggerWrapper}
      >
        <div className={styles.dropdownTrigger}>
          <ChipsWithOverflow
            values={selectedValues}
            emptyLabel={formatDisplayValue(selectedValues)}
            maxRows={2}
          />
        </div>
      </DropdownCell>
    );
  },
);

DropdownCellInner.displayName = 'DropdownCellInner';


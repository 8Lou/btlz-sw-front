import React, { useState } from 'react';
import styles from './MetricRow.module.scss';
import { LinkButton } from '@/shared/ui/link-button';
import Popover from '@/shared/ui/popover';
import ChevronDownIcon from '@/icons/ChevronDownIcon';
import { WbRnpFilterType } from '@/api/api';
import { BuyoutType, DrrType, CheckType } from '@/app/rnp/types';

interface MetricRowProps {
  title: string;
  labels: [string, string];
  values: [string, string];
  hasBorder?: boolean;
  linkButtonTitle?: [string, string];
  filterKey?: 'buyoutType' | 'drrType';
  filterValues?: [BuyoutType | DrrType, BuyoutType | DrrType];
  onFilterChange?: (filter: Partial<WbRnpFilterType>) => void;
  activeFilterValue?: string;
}

export const MetricRow: React.FC<MetricRowProps> = ({
  title,
  labels,
  values,
  hasBorder = true,
  linkButtonTitle,
  filterKey,
  filterValues,
  onFilterChange,
  activeFilterValue,
}) => {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [showInstruction, setShowInstruction] = useState(false);
  const [selectedValue, setSelectedValue] = useState(linkButtonTitle?.[0] || '');

  const toggleInstruction = () => {
    setShowInstruction(!showInstruction);
    setIsPopoverOpen(!isPopoverOpen);
  };

  const handleSelectValue = (value: string) => {
    setSelectedValue(value);
    setIsPopoverOpen(false);
    setShowInstruction(false);
    if (onFilterChange && filterKey && linkButtonTitle && filterValues) {
      const idx = linkButtonTitle.indexOf(value);
      if (idx !== -1) {
        onFilterChange({[filterKey]: filterValues[idx]});
        return;
      }
    }
    if (onFilterChange && linkButtonTitle) {
      const lower = value.toLowerCase();
      if (lower.includes('заказы')) {
        onFilterChange({drrType: DrrType.ORDERS});
        return;
      }
      if (lower.includes('выкупы')) {
        onFilterChange({drrType: DrrType.BUYOUTS});
        return;
      }
      if (lower.includes('факт')) {
        onFilterChange({buyoutType: BuyoutType.FACT});
        return;
      }
      if (lower.includes('прогноз')) {
        onFilterChange({buyoutType: BuyoutType.EXPECTED});
        return;
      }
      if (lower.includes('до спп')) {
        onFilterChange({checkType: CheckType.WITHOUT_SPP});
        return;
      }
      if (lower.includes('с спп')) {
        onFilterChange({checkType: CheckType.WITH_SPP});
        return;
      }
    }
  };

  const showAsText = linkButtonTitle && !onFilterChange;

  return (
    <div className={`${styles.row} ${hasBorder ? styles.rowBorderBottom : ''}`}>
      <div className={styles.titleCell}>
        <div className={styles.titleText}>
          {title}
          {linkButtonTitle && onFilterChange && (
            <Popover
              isOpen={isPopoverOpen}
              onClose={() => setIsPopoverOpen(false)}
              content={
                <div className={styles.dropdownContent}>
                  <div
                    className={styles.dropdownItem}
                    onClick={() => handleSelectValue(linkButtonTitle[0])}
                  >
                    {linkButtonTitle[0]}
                  </div>
                  <div
                    className={styles.dropdownItem}
                    onClick={() => handleSelectValue(linkButtonTitle[1])}
                  >
                    {linkButtonTitle[1]}
                  </div>
                </div>
              }
            >
              <LinkButton
                size="small"
                onClick={toggleInstruction}
                icon={
                  <ChevronDownIcon
                    width={16}
                    height={16}
                    color="#5911B7"
                    className={`${styles.chevronIcon} ${showInstruction ? styles.rotated : ''}`}
                  />
                }
              >
                {selectedValue}
              </LinkButton>
            </Popover>
          )}
          {showAsText && activeFilterValue && (
            <div className={styles.filterText}>
              {activeFilterValue}
            </div>
          )}
        </div>
      </div>
      <div className={styles.labelsColumn}>
        <div className={styles.labelTop}>
          <div className={styles.labelText}>{labels[0]}</div>
        </div>
        <div className={styles.labelBottom}>
          <div className={styles.labelText}>{labels[1]}</div>
        </div>
      </div>
      <div className={styles.valuesColumn}>
        <div className={styles.valueTop}>
          <div className={styles.valueText} data-cell-value>{values[0]}</div>
        </div>
        <div className={styles.valueBottom}>
          <div className={styles.valueText} data-cell-value>{values[1]}</div>
        </div>
      </div>
    </div>
  );
};

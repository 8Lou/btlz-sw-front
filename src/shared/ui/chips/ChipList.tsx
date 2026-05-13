import { CrossLit } from '@/public/images/icons';
import { Key, ReactNode, useMemo, useState } from 'react';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import chipsStyles from './ChipList.module.scss';
import clsx from 'clsx';

interface Props<T> {
  chips: T[];
  maxLength?: number;
  getKey: (chip: T) => Key;
  removeChip?: (chip: T) => void;
  content: (chip: T) => string | ReactNode;
  variant?: 'bg' | 'sm';
  chipClassName?: string;
}

function ChipList<T>({
  chips,
  maxLength = Infinity,
  getKey,
  removeChip,
  content: getContent,
  variant = 'sm',
  chipClassName = '',
}: Props<T>) {
  const [selectedChip, setSelectedChip] = useState<T | null>(null);

  const [filteredChips, hiddenCount] = useMemo(() => {
    if (chips.length > maxLength) {
      const visibleElements = maxLength - 1;

      return [chips.slice(0, visibleElements), chips.length - visibleElements];
    }

    return [chips.slice(), 0];
  }, [chips, maxLength]);

  function handleRemoveChip(e: React.SyntheticEvent, chip: T) {
    e.stopPropagation();
    removeChip?.(chip);
  }

  return (
    <div className={chipsStyles.cellWrapper}>
      <div
        className={clsx(chipsStyles.chipsCell, variant === 'bg' && chipsStyles['chipsCell--big'])}
      >
        {filteredChips?.map((chip) => {
          const content = getContent(chip);

          return (
            <div
              onClick={() => setSelectedChip(chip)}
              key={getKey(chip)}
              className={clsx(
                selectedChip && getKey(selectedChip) === getKey(chip) ? chipsStyles.active : '',
                chipsStyles.chipItem,
                chipClassName,
              )}
            >
              <InfoTooltip
                text={content ?? ''}
                position="top"
                enabled={content != null}
                delay={500}
                parentClassName={chipsStyles.chipTooltipWrap}
              >
                <div className={chipsStyles.chipContent}>{content}</div>
              </InfoTooltip>
              {removeChip && (
                <div onClick={(e) => handleRemoveChip(e, chip)} className={chipsStyles.icon}>
                  <CrossLit color={'var(--color-gray-700)'} width={6} height={6} />
                </div>
              )}
            </div>
          );
        })}
        {hiddenCount ? (
          <div className={`${chipsStyles.chipItem} ${chipsStyles.infoChip}`}>
            <div>+{hiddenCount}</div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default ChipList;

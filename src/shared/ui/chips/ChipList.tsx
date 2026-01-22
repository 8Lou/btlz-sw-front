import { CrossLit } from '@/public/images/icons';
import { Key, ReactNode, useMemo, useState } from 'react';
import chipsStyles from './ChipList.module.scss';

// type Chip = any;

interface Props<T> {
  chips: T[];
  maxLength?: number;
  getKey: (chip: T) => Key;
  removeChip?: (chip: T) => void;
  content: (chip: T) => string | ReactNode;
}

function ChipList<T>({
  chips,
  maxLength = Infinity,
  getKey,
  removeChip,
  content: getContent,
}: Props<T>) {
  const [selectedChip, setSelectedChip] = useState<T | null>(null);

  const [filteredChips, hiddenCount] = useMemo(() => {
    return [chips.slice(0, maxLength), chips.length > maxLength ? chips.length - maxLength : 0];
  }, [chips, maxLength]);

  function handleRemoveChip(e: React.SyntheticEvent, chip: T) {
    e.stopPropagation();
    removeChip?.(chip);
  }

  return (
    <div className={chipsStyles.cellWrapper}>
      <div className={chipsStyles.chipsCell}>
        {filteredChips?.map((chip) => {
          return (
            <div
              onClick={() => setSelectedChip(chip)}
              key={getKey(chip)}
              className={`${selectedChip === chip ? chipsStyles.active : ''} ${chipsStyles.chipItem}`}
            >
              {/* ${chip.includes('+') ? chipsStyles.infoChip : ''} */}
              <div>{getContent(chip)}</div>
              {removeChip && (
                <div onClick={(e) => handleRemoveChip(e, chip)} className={chipsStyles.icon}>
                  <CrossLit color={'#4B5675'} width={6} height={6} />
                </div>
              )}
            </div>
          );
          // onClick={() => setSelectedChip(`+${hiddenCount}`)}
        })}
        {hiddenCount ? (
          <div
            className={`${selectedChip === `+${hiddenCount}` ? chipsStyles.active : ''} ${chipsStyles.chipItem} ${chipsStyles.infoChip}`}
          >
            <div>+{hiddenCount}</div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default ChipList;

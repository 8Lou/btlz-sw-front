import React, { useEffect, useMemo, useRef, useState } from 'react';
import styles from './baseTable.styles.module.scss';
import SearchIcon from '@/icons/SearchIcon';
import Input from '@/shared/ui/input/Input';
import Button from '@/shared/ui/button/Button';
import PlusIcon from '@/icons/PlusIcon';
import AcceptIcon from '@/icons/AcceptIcon';
import CrossIcon from '@/icons/CrossIcon';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import MenuDotes from '@/icons/MenuDotes';
import useClickOutside from '@/hooks/useClickOutside';
import clsx from 'clsx';
import Popover from '@/shared/ui/popover/PopoverWithTrigger';
import { Sizes } from '@/shared/types/enums';

export interface SelectableItem {
  id: string | number;
  name: string;
  [key: string]: unknown;
}

interface MenuPopoverProps {
  editFn: (() => void) | null;
  deleteFn: () => void;
  setShowedMenu: (val: string) => void;
}

const ItemMenuPopover = ({ editFn, deleteFn, setShowedMenu }: MenuPopoverProps) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  useClickOutside(wrapperRef, () => setShowedMenu(''));

  return (
    <div ref={wrapperRef} className={styles.menu}>
      {editFn ? (
        <div
          onClick={(e) => {
            e.stopPropagation();
            editFn();
          }}
          className={styles.menuItem}
        >
          Редактировать
        </div>
      ) : null}
      <div
        onClick={(e) => {
          e.stopPropagation();
          deleteFn();
        }}
        className={`${styles.menuItem} ${styles.removeButton}`}
      >
        Удалить
      </div>
    </div>
  );
};

interface SelectableItemsModalProps<T extends SelectableItem> {
  title: string;
  searchPlaceholder: string;
  addNewItemLabel: string;
  items: T[];
  selectedItemIds: (string | number)[];
  isItemSelected: (item: T) => boolean;
  getItemName: (item: T) => string;
  getItemId: (item: T) => string | number;
  onItemToggle: (item: T) => void;
  onAddNewItem?: (name: string) => void | Promise<void>;
  onEditItem?: (item: T, newName: string) => void | Promise<void>;
  onDeleteItem?: (item: T) => void | Promise<void>;
  onSave?: () => void | Promise<void>;
  onCancel?: () => void;
  showSaveCancelButtons?: boolean;
  disabledDuringEdit?: boolean;
  addNewItemTitle?: string;
  addNewItemMaxLength?: number;
  renderItemContent?: (item: T) => React.ReactNode;
}

function SelectableItemsModal<T extends SelectableItem>({
  title,
  searchPlaceholder,
  addNewItemLabel,
  items,
  isItemSelected,
  getItemName,
  getItemId,
  onItemToggle,
  onAddNewItem,
  onEditItem,
  onDeleteItem,
  onSave,
  onCancel,
  showSaveCancelButtons = false,
  disabledDuringEdit = false,
  addNewItemTitle,
  addNewItemMaxLength,
  renderItemContent,
}: SelectableItemsModalProps<T>) {
  const [isAddNewItem, setIsAddNewItem] = useState(false);
  const [newItemName, setNewItemName] = useState<string>('');
  const [updateItemName, setUpdateItemName] = useState<string>('');
  const [editItem, setEditItem] = useState<string | number>('');
  const [searchValue, setSearchValue] = useState<string>('');
  const [showedMenu, setShowedMenu] = useState<string | number>('');
  const savedSelectionState = useRef<Map<string | number, boolean>>(new Map());

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const name = getItemName(item).toLowerCase();
      return name.includes(searchValue.toLowerCase());
    });
  }, [searchValue, items, getItemName]);

  const itemSelectionMap = useMemo(() => {
    const map = new Map<string | number, boolean>();
    filteredItems.forEach((item) => {
      const itemId = getItemId(item);
      if (savedSelectionState.current.has(itemId)) {
        map.set(itemId, savedSelectionState.current.get(itemId)!);
      } else {
        const isSelected = isItemSelected(item);
        map.set(itemId, isSelected);
      }
    });
    return map;
  }, [filteredItems, isItemSelected, getItemId]);

  useEffect(() => {
    return () => {
      setShowedMenu('');
    };
  }, []);

  const addNewItemHandler = async () => {
    if (!newItemName) {
      return;
    }
    if (onAddNewItem) {
      await onAddNewItem(newItemName);
    }
    setIsAddNewItem(false);
    setNewItemName('');
  };

  const handleNewItemKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addNewItemHandler();
    }
  };

  const handleEditItemKeyDown = (e: React.KeyboardEvent, item: T) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      editItemHandler(item);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    setSearchValue(e.target.value);
  };

  const handleAcceptNewItemClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    addNewItemHandler();
  };

  const handleCancelNewItemClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setNewItemName('');
    setIsAddNewItem(false);
  };

  const handleConfirmEditClick = (item: T) => (e: React.MouseEvent) => {
    e.stopPropagation();
    editItemHandler(item);
  };

  const handleCancelEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditItem('');
  };

  const handleOpenEditItem = (item: T) => () => {
    const itemId = getItemId(item);
    setShowedMenu('');
    savedSelectionState.current.set(itemId, isItemSelected(item));
    setEditItem(itemId);
    setUpdateItemName(getItemName(item));
  };

  const handleMenuDotsClick = (itemId: string | number) => (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowedMenu(itemId);
  };

  const editItemHandler = async (item: T) => {
    if (!updateItemName) {
      return;
    }
    if (onEditItem) {
      const itemId = getItemId(item);
      const currentSelection = isItemSelected(item);
      savedSelectionState.current.set(itemId, currentSelection);

      await onEditItem(item, updateItemName);

      setUpdateItemName('');
      setEditItem('');

      setTimeout(() => {
        savedSelectionState.current.delete(itemId);
      }, 300);
    }
  };

  const deleteItemHandler = async (item: T) => {
    if (onDeleteItem) {
      await onDeleteItem(item);
    }
    setUpdateItemName('');
    setEditItem('');
  };

  const handleSave = async () => {
    if (onSave) {
      await onSave();
    }
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    }
  };

  const isEditMode = editItem !== '';

  return (
    <div className={styles.popoverModal}>
      <div
        className={styles.popoverModalTags}
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <div className={styles.title}>{title}</div>
        <div className={styles.search}>
          <Input
            autoFocus={true}
            placeholder={searchPlaceholder}
            size={Sizes.Sm}
            prefixIcon={<SearchIcon width={13} height={13} />}
            onClick={(e) => e.stopPropagation()}
            onChange={handleSearchChange}
          />
        </div>
        <div className={styles.row}>
          {isAddNewItem ? (
            <div className={clsx(styles.editCell, addNewItemTitle && styles.editCellWithTitle)}>
              {addNewItemTitle && <div className={styles.title}>{addNewItemTitle}</div>}
              <input
                autoFocus={true}
                onChange={(e) => setNewItemName(e.target.value)}
                onKeyDown={handleNewItemKeyDown}
                value={newItemName || ''}
                onClick={(e) => e.stopPropagation()}
                type="text"
                maxLength={addNewItemMaxLength}
              />
              <div className={styles.inputButtons}>
                <div className={styles.acceptIcon} onClick={handleAcceptNewItemClick}>
                  <AcceptIcon />
                </div>
                <div onClick={handleCancelNewItemClick}>
                  <CrossIcon />
                </div>
              </div>
            </div>
          ) : (
            <Button
              size="sm"
              onClick={() => setIsAddNewItem(true)}
              variant={showSaveCancelButtons ? 'link' : 'ghost'}
              disabled={!onAddNewItem}
              leftIcon={
                <PlusIcon
                  width={showSaveCancelButtons ? 13 : 12}
                  height={showSaveCancelButtons ? 13 : 12}
                  color="var(--color-primary-500)"
                />
              }
            >
              {addNewItemLabel}
            </Button>
          )}
        </div>
      </div>

      <div className={styles.tagsMenu}>
        {filteredItems?.map((item) => {
          const itemId = getItemId(item);
          const itemName = getItemName(item);
          const isEditing = editItem === itemId;
          const isSelected = itemSelectionMap.get(itemId) ?? isItemSelected(item);

          return (
            <div
              key={itemId}
              className={clsx(styles.tagMenuItem, isSelected && styles.active)}
              onClick={() => onItemToggle(item)}
            >
              {isEditing ? (
                <div className={styles.editCell} onClick={(e) => e.stopPropagation()}>
                  <input
                    onChange={(e) => setUpdateItemName(e.target.value)}
                    onKeyDown={(e) => handleEditItemKeyDown(e, item)}
                    value={updateItemName || ''}
                    onClick={(e) => e.stopPropagation()}
                    type="text"
                  />
                  <div className={styles.inputButtons}>
                    <div className={styles.acceptIcon} onClick={handleConfirmEditClick(item)}>
                      <AcceptIcon />
                    </div>
                    <div onClick={handleCancelEditClick}>
                      <CrossIcon />
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div
                    className={styles.checkbox}
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                  >
                    <Checkbox
                      size="sm"
                      checked={isSelected}
                      onChange={() => {
                        onItemToggle(item);
                      }}
                    />
                  </div>
                  <div className={styles.itemName}>
                    {renderItemContent ? (
                      <span className={styles.itemNameText}>{renderItemContent(item)}</span>
                    ) : (
                      <span className={styles.itemNameText}>{itemName}</span>
                    )}
                  </div>
                  {(onEditItem || onDeleteItem) && (
                    <div className={styles.icon}>
                      <Popover
                        visible={showedMenu === itemId}
                        content={
                          <ItemMenuPopover
                            setShowedMenu={setShowedMenu}
                            deleteFn={() => deleteItemHandler(item)}
                            editFn={onEditItem ? handleOpenEditItem(item) : null}
                          />
                        }
                      >
                        <div onClick={handleMenuDotsClick(itemId)}>
                          <MenuDotes width={16} height={16} />
                        </div>
                      </Popover>
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>
      {showSaveCancelButtons && (
        <div className="flex gap-3 p-4 border-t border-gray-200 bg-white">
          <Button
            disabled={disabledDuringEdit && isEditMode}
            size="sm"
            onClick={handleSave}
            variant="primary"
            fullWidth
          >
            Сохранить
          </Button>
          <Button
            disabled={disabledDuringEdit && isEditMode}
            size="sm"
            onClick={handleCancel}
            variant="outline"
            fullWidth
          >
            Отмена
          </Button>
        </div>
      )}
    </div>
  );
}

export default SelectableItemsModal;

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useBaseTableContext } from '@/components/baseTable/BaseTableContext';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { Row } from '@/components/baseTable/types';
import { ToastType } from '@/contexts/ToastContext/types';
import baseTableStyles from '@/components/baseTable/components/baseTable.styles.module.scss';
import styles from '@/components/baseTable/components/baseTable.styles.module.scss';
import SearchIcon from '../../../../public/images/icons/SearchIcon';
import Input from '@/shared/ui/input/Input';
import ButtonNew from '@/components/baseTable/components/ButtonNew';
import PlusIcon from '../../../../public/images/icons/PlusIcon';
import AcceptIcon from '../../../../public/images/icons/AcceptIcon';
import CrossIcon from '../../../../public/images/icons/CrossIcon';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import Popover from '@/shared/ui/popover/PopoverWithTrigger';
import MenuDotes from '../../../../public/images/icons/MenuDotes';
import useClickOutside from '@/hooks/useClickOutside';

type PopoverWithMenuProps<T> = {
  row: Row;
  showedMenu: string;
  setShowedMenu: (showedMenu: string) => void;
  currentValues?: T[];
  allValues: T[];
  fieldName: keyof T;
  fieldId: keyof T;
  addNewItem?: (value: unknown) => void;
  deleteItem?: (value: T) => void;
  change?: ({ value, id }: { value: string; id: string }) => void;
  addItemToCart?: ({ value, id }: { value: string[]; id: string }) => void;
  searchPlaceHolder: string;
  newItemLabel: string;
};

const PopoverWithMenu = <T,>({
  row,
  showedMenu,
  setShowedMenu,
  allValues,
  fieldName,
  fieldId,
  addNewItem,
  deleteItem,
  change,
  addItemToCart,
  searchPlaceHolder,
  newItemLabel,
}: PopoverWithMenuProps<T>) => {
  const [isNewValue, setIsAddNewValue] = useState(false);
  const [newValue, setNewValue] = useState<string>('');
  const [updateTagName, setUpdateTagName] = useState<string>('');
  const [editTag, setEditTag] = useState<string>('');
  const [searchValue, setSearchValue] = useState<string>('');
  /**/
  const { workspace } = useWorkspace();
  const { allTags, revalidateTags } = useBaseTableContext();

  const filteredValues = useMemo(() => {
    return [...allValues].filter((value) => {
      return (value[fieldName] as string).toLowerCase().includes(searchValue.toLowerCase());
    });
  }, [searchValue, allValues, fieldName]);

  const { showToast } = useToast();

  useEffect(() => {
    return () => {
      setShowedMenu('');
    };
  }, []);

  const addNewItemHandler = async () => {
    if (!workspace || !newValue) {
      return;
    }
    if (addNewItem) {
      addNewItem(newValue);
    }
    setIsAddNewValue(false);
    setNewValue('');
    revalidateTags();
  };

  const changeHandler = async (id: string) => {
    if (!workspace || !updateTagName) {
      return;
    }
    if (change) {
      change({ value: updateTagName, id: id });
    }
    setUpdateTagName('');
    setEditTag('');
  };

  const deleteItemHandler = async (value: T) => {
    if (!workspace) {
      return;
    }
    if (deleteItem) {
      deleteItem(value);
    }
    setUpdateTagName('');
    setEditTag('');
    revalidateTags();
  };

  const addTagToCartHandler = async (row: Row, tag: T) => {
    let newValues = [...allValues.map((el) => el[fieldName])];

    if (allValues.find((el) => el[fieldId] === row[fieldId as string])) {
      newValues = newValues.filter((item) => item !== tag[fieldName]);
    } else {
      newValues.push(tag[fieldName]);
    }
    if (!workspace || !allTags) {
      return;
    }
    try {
      if (addItemToCart) {
        addItemToCart({ id: row[fieldId] as string, value: newValues as string[] });
      }
    } catch (error) {
      if (error instanceof Error) {
        showToast(error.message, ToastType.Error);
      }
    }
  };

  return (
    <div className={baseTableStyles.popoverModal} style={{ width: 300 }}>
      <div className={baseTableStyles.title}>Выберите или создайте новый</div>
      <div className={baseTableStyles.search}>
        <div className={baseTableStyles.searchIcon}>
          <SearchIcon />
        </div>
        <Input
          placeholder={searchPlaceHolder || 'Поиск'}
          style={{ height: 32, marginBottom: 6, paddingLeft: 28 }}
          onChange={(e) => {
            e.preventDefault();
            setSearchValue(e.target.value);
          }}
        />
      </div>
      <div style={{ position: 'relative' }} className={baseTableStyles.row}>
        <ButtonNew onClick={() => setIsAddNewValue(true)} variant={'ghost'}>
          <div style={{ marginRight: 4 }}>
            <PlusIcon width={12} height={12} color={'#762ADA'} />
          </div>
          {newItemLabel || 'Добавить новый'}
        </ButtonNew>
        {isNewValue && (
          <div className={styles.editCell}>
            <input
              onChange={(e) => setNewValue(e.target.value)}
              value={newValue || ''}
              onClick={(e) => e.stopPropagation()}
              type="text"
            />
            <div className={styles.inputButtons}>
              <div onClick={addNewItemHandler} style={{ marginRight: 4 }}>
                <AcceptIcon />
              </div>
              <div
                onClick={() => {
                  setNewValue('');
                  setIsAddNewValue(false);
                }}
              >
                <CrossIcon />
              </div>
            </div>
          </div>
        )}
      </div>
      <div className={baseTableStyles.tagsMenu}>
        {filteredValues?.map((value) => (
          <div
            key={`${value[fieldId]}-${value[fieldName]}`}
            className={`${baseTableStyles.tagMenuItem} ${baseTableStyles.active}`}
          >
            {editTag === value[fieldName] && (
              <div className={styles.editCell}>
                <input
                  onChange={(e) => setUpdateTagName(e.target.value)}
                  value={updateTagName || ''}
                  onClick={(e) => e.stopPropagation()}
                  type="text"
                />
                <div className={styles.inputButtons}>
                  <div
                    onClick={() => changeHandler(value[fieldId] as string)}
                    style={{ marginRight: 4 }}
                  >
                    <AcceptIcon />
                  </div>
                  <div
                    onClick={() => {
                      setEditTag('');
                    }}
                  >
                    <CrossIcon />
                  </div>
                </div>
              </div>
            )}
            <div className={baseTableStyles.checkbox}>
              <Checkbox
                size="sm"
                checked={!!allValues?.find((el) => el[fieldId] === value[fieldId])}
                onChange={() => addTagToCartHandler(row, value)}
              />
            </div>
            {value[fieldName] as string}
            <div className={baseTableStyles.icon}>
              <Popover
                visible={showedMenu === value[fieldName]}
                content={
                  <MenuPopover
                    setShowedMenu={setShowedMenu}
                    deleteFn={() => deleteItemHandler(value)}
                    editFn={
                      change
                        ? () => {
                            setShowedMenu('');
                            setEditTag(value[fieldName] as string);
                            setUpdateTagName(value[fieldName] as string);
                          }
                        : null
                    }
                  />
                }
              >
                <div onClick={() => setShowedMenu(value[fieldName] as string)}>
                  <MenuDotes />
                </div>
              </Popover>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

interface MenuPopoverProps {
  editFn: (() => void) | null;
  deleteFn: () => void;
  setShowedMenu: (val: string) => void;
}
const MenuPopover = ({ editFn, deleteFn, setShowedMenu }: MenuPopoverProps) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  useClickOutside(wrapperRef, () => setShowedMenu(''));

  return (
    <div ref={wrapperRef} className={baseTableStyles.menu}>
      {editFn ? (
        <div onClick={editFn} className={baseTableStyles.menuItem}>
          Редактировать
        </div>
      ) : null}
      <div style={{ color: '#F8285A' }} onClick={deleteFn} className={baseTableStyles.menuItem}>
        Удалить
      </div>
    </div>
  );
};

export default PopoverWithMenu;

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Row } from '@/components/baseTable/types';
import tagsStyles from './tagsCell.module.scss';
import CrossLit from '../../../../../../public/images/icons/CrossLit';
import Popover from '@/shared/ui/popover/PopoverWithTriggerRoot';
import MenuPopover from '@/shared/ui/popover/PopoverWithTrigger';
import baseTableStyles from '@/components/baseTable/components/baseTable.styles.module.scss';
import styles from '@/components/baseTable/components/baseTable.styles.module.scss';
import Input from '@/shared/ui/input/Input';
import MenuDotes from '../../../../../../public/images/icons/MenuDotes';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import PlusIcon from '../../../../../../public/images/icons/PlusIcon';
import { useBaseTableContext } from '@/components/baseTable/BaseTableContext';
import useClickOutside from '@/hooks/useClickOutside';
import SearchIcon from '../../../../../../public/images/icons/SearchIcon';
import AcceptIcon from '../../../../../../public/images/icons/AcceptIcon';
import CrossIcon from '../../../../../../public/images/icons/CrossIcon';
import {
  addNewTag,
  addTagsToCart,
  deleteTag,
  deleteTagFromCard,
  updateTag,
  WbTag,
} from '@/api/api';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import Button from '@/shared/ui/button/Button';
import clsx from 'clsx';

type RowWithTags = Row & { tags: Array<{ id: string; name: string }> };

const TagsCell = ({ row }: { row: Row }) => {
  const typedRow = row as RowWithTags;
  const [showedMenu, setShowedMenu] = useState('');
  const { allTags, revalidateTags, revalidateTable } = useBaseTableContext();
  const { workspace } = useWorkspace();
  const { showToast } = useToast();
  const [selectedTag, setSelectedTag] = useState('');
  const [hiddenCnt, setHiddenCnt] = useState(0);

  const filteredTags = useMemo(() => {
    const tags = (typedRow.tags?.map((el) => el.name) as unknown as string[]) || [];
    const rowTagsLength = tags.reduce((acc, el) => {
      return acc + el.length + 20;
    }, 0);

    if (rowTagsLength > 90) {
      const newArr = [...tags];
      const removedElements = newArr.sort((a, b) => b.length - a.length).splice(2);
      setHiddenCnt(removedElements.length);
      return newArr;
    } else {
      return tags;
    }
  }, [row.tags]);

  const removeTagFromCart = async (e: React.SyntheticEvent, row: RowWithTags, tagName: string) => {
    const tagId = allTags.find((el) => el.name === tagName)?.id;
    e.stopPropagation();
    if (!workspace || !tagId) {
      return;
    }
    try {
      await deleteTagFromCard(workspace?.id, {
        sid: row.sid as number,
        nmId: row.nmId as number,
        tagId,
      });
      revalidateTable();
      revalidateTags();
    } catch (error) {
      if (error instanceof Error) {
        showToast(error.message, ToastType.Error);
      }
    }
  };

  return (
    <Popover
      trigger={'click'}
      placement={'bottom'}
      className={'fullWidth'}
      content={<TagContent row={typedRow} showedMenu={showedMenu} setShowedMenu={setShowedMenu} />}
      clickOutSideClb={() => setSelectedTag('')}
    >
      <div className={tagsStyles.tagsCell}>
        {filteredTags?.map((tag) => {
          return (
            <div
              onClick={() => setSelectedTag(tag)}
              key={tag}
              className={`${selectedTag === tag ? tagsStyles.active : ''} ${tagsStyles.tagItem} ${tag.includes('+') ? tagsStyles.infoTag : ''}`}
            >
              <div>{tag}</div>
              <div onClick={(e) => removeTagFromCart(e, typedRow, tag)} className={tagsStyles.icon}>
                <CrossLit color={'#4B5675'} width={6} height={6} />
              </div>
            </div>
          );
        })}
        {hiddenCnt ? (
          <div
            onClick={() => setSelectedTag(`+${hiddenCnt}`)}
            className={`${selectedTag === `+${hiddenCnt}` ? tagsStyles.active : ''} ${tagsStyles.tagItem} ${tagsStyles.infoTag}`}
          >
            <div>+{hiddenCnt}</div>
          </div>
        ) : null}
      </div>
    </Popover>
  );
};

type TagPopoverProps = {
  row: RowWithTags;
  showedMenu: string;
  setShowedMenu: (showedMenu: string) => void;
};
const TagContent = ({ row, showedMenu, setShowedMenu }: TagPopoverProps) => {
  const { allTags, revalidateTags, revalidateTable } = useBaseTableContext();
  const [isAddNewTag, setIsAddNewTag] = useState(false);
  const [newTagName, setNewTagName] = useState<string>('');
  const [updateTagName, setUpdateTagName] = useState<string>('');
  const [editTag, setEditTag] = useState<string>('');
  const [searchTag, setSearchTag] = useState<string>('');
  const { workspace } = useWorkspace();

  const filteredTags = useMemo(() => {
    return [...allTags].filter((tag) => {
      return tag.name.toLowerCase().includes(searchTag.toLowerCase());
    });
  }, [searchTag, allTags]);
  const { showToast } = useToast();

  useEffect(() => {
    return () => {
      setShowedMenu('');
    };
  }, []);

  const addNewTagHandler = async () => {
    if (!workspace || !newTagName) {
      return;
    }
    await addNewTag(workspace.id, { name: newTagName });
    setIsAddNewTag(false);
    setNewTagName('');
    revalidateTags();
    revalidateTable();
  };

  const updateTagNameHandler = async (tagId: number) => {
    if (!workspace || !updateTagName) {
      return;
    }
    await updateTag(workspace.id, { name: updateTagName, id: tagId });
    setUpdateTagName('');
    setEditTag('');
    revalidateTags();
    revalidateTable();
  };

  const deleteTagHandler = async (tagId: number) => {
    if (!workspace) {
      return;
    }
    await deleteTag(workspace.id, { id: tagId });
    setUpdateTagName('');
    setEditTag('');
    revalidateTags();
    revalidateTable();
  };

  const addTagToCartHandler = async (row: RowWithTags, tag: WbTag) => {
    const newTags = [...((row.tags?.map((el) => el.name) as unknown as string[]) || [])];
    const isDeleteTag = newTags.includes(tag.name);
    if (!isDeleteTag) {
      newTags.push(tag.name);
    }
    if (!workspace || !allTags) {
      return;
    }
    try {
      if (!isDeleteTag) {
        await addTagsToCart(workspace.id, {
          sid: row.sid as number,
          nmId: row.nmId as number,
          tagIds: newTags.map((tagName) => allTags.find((tag) => tag.name === tagName)?.id),
        });
      }
      if (isDeleteTag) {
        await deleteTagFromCard(workspace.id, {
          sid: row.sid as number,
          nmId: row.nmId as number,
          tagId: tag.id,
        });
      }
      revalidateTags();
      revalidateTable();
    } catch (error) {
      if (error instanceof Error) {
        showToast(error.message, ToastType.Error);
      }
    }
  };

  return (
    <div className={baseTableStyles.popoverModal}>
      <div className={baseTableStyles.title}>Выберите или создайте новый</div>
      <div className={baseTableStyles.search}>
        <div className={baseTableStyles.searchIcon}>
          <SearchIcon />
        </div>
        <Input
          autoFocus={true}
          placeholder={'Поиск тега'}
          height={32}
          withIcon={true}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => {
            e.preventDefault();
            setSearchTag(e.target.value);
          }}
        />
      </div>
      <div className={baseTableStyles.row}>
        <Button
          textAlign={'left'}
          size={'xxs'}
          onClick={() => setIsAddNewTag(true)}
          variant={'ghost'}
        >
          <div className={baseTableStyles.plusIcon}>
            <PlusIcon width={12} height={12} color={'#762ADA'} />
          </div>
          Добавить новый тег
        </Button>
        {isAddNewTag && (
          <div className={`${styles.editCell} ${styles.editCellWithTitle}`}>
            <div className={styles.title}>Название нового тега</div>
            <input
              autoFocus={true}
              onChange={(e) => setNewTagName(e.target.value)}
              value={newTagName || ''}
              onClick={(e) => e.stopPropagation()}
              type="text"
            />
            <div className={styles.inputButtons}>
              <div className={styles.acceptIcon} onClick={addNewTagHandler}>
                <AcceptIcon />
              </div>
              <div
                onClick={() => {
                  setNewTagName('');
                  setIsAddNewTag(false);
                }}
              >
                <CrossIcon />
              </div>
            </div>
          </div>
        )}
      </div>
      {isAddNewTag && <div className={styles.delimOuter}></div>}
      <div className={baseTableStyles.tagsMenu}>
        {filteredTags?.map((tag) => (
          <div
            key={tag.id}
            className={clsx(
              baseTableStyles.tagMenuItem,
              (row.tags?.map((el) => el.name) || []).includes(tag.name)
                ? baseTableStyles.active
                : '',
            )}
          >
            {editTag === tag.name && (
              <div className={styles.editCell}>
                <input
                  onChange={(e) => setUpdateTagName(e.target.value)}
                  value={updateTagName || ''}
                  onClick={(e) => e.stopPropagation()}
                  type="text"
                />
                <div className={styles.inputButtons}>
                  <div className={styles.acceptIcon} onClick={() => updateTagNameHandler(tag.id)}>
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
                checked={(row.tags?.map((el) => el.name) || []).includes(tag.name)}
                onChange={() => addTagToCartHandler(row, tag)}
              />
            </div>
            {tag.name}
            <div className={baseTableStyles.icon}>
              <MenuPopover
                visible={showedMenu === tag.name}
                content={
                  <TagsMenuPopover
                    setShowedMenu={setShowedMenu}
                    deleteFn={() => deleteTagHandler(tag.id)}
                    editFn={() => {
                      setShowedMenu('');
                      setEditTag(tag.name);
                      setUpdateTagName(tag.name);
                    }}
                  />
                }
              >
                <div onClick={() => setShowedMenu(tag.name)}>
                  <MenuDotes />
                </div>
              </MenuPopover>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

interface TagsMenuPopoverProps {
  editFn: () => void;
  deleteFn: () => void;
  setShowedMenu: (val: string) => void;
}

const TagsMenuPopover = ({ editFn, deleteFn, setShowedMenu }: TagsMenuPopoverProps) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  useClickOutside(wrapperRef, () => setShowedMenu(''));

  return (
    <div ref={wrapperRef} className={baseTableStyles.menu}>
      <div onClick={editFn} className={baseTableStyles.menuItem}>
        Редактировать
      </div>
      <div
        className={`${baseTableStyles.menuItem} ${baseTableStyles.removeButton}`}
        onClick={deleteFn}
      >
        Удалить
      </div>
    </div>
  );
};

export default TagsCell;

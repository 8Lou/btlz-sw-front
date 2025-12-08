import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Row } from '@/components/baseTable/types';
import tagsStyles from './tagsCell.module.scss';
import CrossLit from '@/public/images/icons/CrossLit';
import Popover from '@/shared/ui/popover/PopoverWithTriggerRoot';
import { PopoverRef } from '@/shared/ui/popover/types';
import { useBaseTableContext } from '@/components/baseTable/BaseTableContext';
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
import SelectableItemsModal, { SelectableItem } from '@/components/baseTable/components/SelectableItemsModal';

type RowWithTags = Row & { tags: Array<{ id: string; name: string }> };

const TagsCell = ({ row }: { row: Row }) => {
  const typedRow = row as RowWithTags;
  const { allTags, revalidateTags } = useBaseTableContext();
  const { workspace } = useWorkspace();
  const { showToast } = useToast();
  const [selectedTag, setSelectedTag] = useState('');
  const popoverRef = useRef<PopoverRef>(null);
  const [localTags, setLocalTags] = useState<RowWithTags['tags']>(typedRow.tags || []);

  useEffect(() => {
    setLocalTags(typedRow.tags || []);
  }, [typedRow.tags]);

  const { filteredTags, hiddenCnt } = useMemo(() => {
    const tags = (localTags?.map((el) => el.name) as unknown as string[]) || [];
    const rowTagsLength = tags.reduce((acc, el) => {
      return acc + el.length + 20;
    }, 0);

    if (rowTagsLength > 90) {
      const newArr = [...tags];
      const removedElements = newArr.sort((a, b) => b.length - a.length).splice(2);
      return {
        filteredTags: newArr,
        hiddenCnt: removedElements.length,
      };
    } else {
      return {
        filteredTags: tags,
        hiddenCnt: 0,
      };
    }
  }, [localTags]);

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
      setLocalTags((prev) => prev?.filter((t) => t.name !== tagName));
      revalidateTags();
    } catch (error) {
      if (error instanceof Error) {
        showToast(error.message, ToastType.Error);
      }
    }
  };

  return (
    <Popover
      ref={popoverRef}
      trigger="click"
      placement="right"
      offset={8}
      className="fullWidth"
      content={
        <TagContent
          row={typedRow}
          rowTags={localTags || []}
          onTagsUpdate={setLocalTags}
          onClose={() => popoverRef.current?.hide()}
        />
      }
      clickOutSideClb={() => setSelectedTag('')}
    >
      <div className={tagsStyles.cellWrapper}>
        <div className={tagsStyles.tagsCell}>
          {filteredTags?.map((tag) => {
            return (
              <div
                onClick={() => setSelectedTag(tag)}
                key={tag}
                className={`${selectedTag === tag ? tagsStyles.active : ''} ${tagsStyles.tagItem} ${tag.includes('+') ? tagsStyles.infoTag : ''}`}
              >
                <div>{tag}</div>
                <div
                  onClick={(e) => removeTagFromCart(e, typedRow, tag)}
                  className={tagsStyles.icon}
                >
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
      </div>
    </Popover>
  );
};

type TagPopoverProps = {
  row: RowWithTags;
  rowTags: RowWithTags['tags'];
  onTagsUpdate: (tags: RowWithTags['tags']) => void;
  onClose: () => void;
};

type TagItem = WbTag & SelectableItem;

const TagContent = ({ row, rowTags, onTagsUpdate, onClose }: TagPopoverProps) => {
  const { allTags, revalidateTags } = useBaseTableContext();
  const { workspace } = useWorkspace();
  const { showToast } = useToast();

  const initialSelectedTagIds = useMemo(() => {
    return (rowTags || []).map((tag) => {
      const foundTag = allTags.find((t) => t.name === tag.name);
      return foundTag?.id;
    }).filter((id): id is number => id !== undefined);
  }, [rowTags, allTags]);

  const [selectedTagIds, setSelectedTagIds] = useState<number[]>(initialSelectedTagIds);

  useEffect(() => {
    setSelectedTagIds(initialSelectedTagIds);
  }, [initialSelectedTagIds]);

  const tagItems: TagItem[] = useMemo(() => {
    return allTags.map((tag) => ({
      ...tag,
      id: tag.id,
      name: tag.name,
    }));
  }, [allTags]);

  const addNewTagHandler = async (name: string) => {
    if (!workspace || !name) {
      return;
    }
    await addNewTag(workspace.id, { name });
    revalidateTags();
  };

  const updateTagHandler = async (tag: TagItem, newName: string) => {
    if (!workspace || !newName) {
      return;
    }
    await updateTag(workspace.id, { name: newName, id: tag.id });
    revalidateTags();
  };

  const deleteTagHandler = async (tag: TagItem) => {
    if (!workspace) {
      return;
    }
    await deleteTag(workspace.id, { id: tag.id });
    revalidateTags();
  };

  const handleTagToggle = (tag: TagItem) => {
    setSelectedTagIds((prev) => {
      if (prev.includes(tag.id)) {
        return prev.filter((id) => id !== tag.id);
      } else {
        return [...prev, tag.id];
      }
    });
  };

  const handleSave = async () => {
    if (!workspace || !allTags) {
      return;
    }

    const tagsToAdd = selectedTagIds.filter((id) => !initialSelectedTagIds.includes(id));
    const tagsToRemove = initialSelectedTagIds.filter((id) => !selectedTagIds.includes(id));

    if (tagsToAdd.length === 0 && tagsToRemove.length === 0) {
      onClose();
      return;
    }

    try {
      let updatedSelectedTagIds = selectedTagIds;

      if (tagsToRemove.length > 0) {
        for (const tagId of tagsToRemove) {
          await deleteTagFromCard(workspace.id, {
            sid: row.sid as number,
            nmId: row.nmId as number,
            tagId,
          });
        }
        updatedSelectedTagIds = selectedTagIds.filter((id) => !tagsToRemove.includes(id));
        setSelectedTagIds(updatedSelectedTagIds);
      }

      const finalTagsToAdd = updatedSelectedTagIds.filter((id) => !initialSelectedTagIds.includes(id));

      if (finalTagsToAdd.length > 0) {
        await addTagsToCart(workspace.id, {
          sid: row.sid as number,
          nmId: row.nmId as number,
          tagIds: finalTagsToAdd,
        });
      }

      const updatedTags =
        updatedSelectedTagIds
          .map((id) => allTags.find((t) => t.id === id))
          .filter((t): t is WbTag => Boolean(t))
          .map((t) => ({ id: String(t.id), name: t.name }));
      onTagsUpdate(updatedTags);
      revalidateTags();
      onClose();
    } catch (error) {
      revalidateTags();
      if (error instanceof Error) {
        showToast(error.message, ToastType.Error);
      }
    }
  };

  const handleCancel = () => {
    setSelectedTagIds(initialSelectedTagIds);
    onClose();
  };

  const isTagSelected = (tag: TagItem) => {
    return selectedTagIds.includes(tag.id);
  };

  return (
    <SelectableItemsModal<TagItem>
      title="Выберите или создайте новый"
      searchPlaceholder="Поиск тега"
      addNewItemLabel="Добавить новый тег"
      addNewItemTitle="Название нового тега"
      items={tagItems}
      selectedItemIds={selectedTagIds}
      isItemSelected={isTagSelected}
      getItemName={(tag) => tag.name}
      getItemId={(tag) => tag.id}
      onItemToggle={handleTagToggle}
      onAddNewItem={addNewTagHandler}
      onEditItem={updateTagHandler}
      onDeleteItem={deleteTagHandler}
      onSave={handleSave}
      onCancel={handleCancel}
      showSaveCancelButtons={true}
      disabledDuringEdit={true}
    />
  );
};

export default TagsCell;

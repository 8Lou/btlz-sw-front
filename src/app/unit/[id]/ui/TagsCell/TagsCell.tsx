import { addNewTag, addTagsToCart, deleteTag, deleteTagFromCard, updateTag, WbTag } from '@/api/api';
import SelectableItemsModal, {
  SelectableItem,
} from '@/components/baseTable/components/SelectableItemsModal';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { ChipList } from '@/shared/ui/chips';
import Popover from '@/shared/ui/popover/PopoverWithTriggerRoot';
import { PopoverRef } from '@/shared/ui/popover/types';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { UnitRow } from '../../model';
import useTags from '../../model/useTags';

type Tag = UnitRow['tags'][number];

const TagsCell = ({ row }: { row: UnitRow }) => {
  const { fetchTags } = useTags();

  const { workspace } = useWorkspace();
  const { showToast } = useToast();
  const popoverRef = useRef<PopoverRef>(null);
  const [localTags, setLocalTags] = useState(
    row.tags.slice().sort((a, b) => (a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1)) || [],
  );

  useEffect(() => {
    setLocalTags(
      row.tags.slice().sort((a, b) => (a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1)) || [],
    );
  }, [row.tags]);

  function getTagKey(tag: Tag) {
    return tag.id;
  }

  function handleRemoveTag(tag: Tag) {
    const tagId = Number(tag.id);
    if (!workspace || !tagId || isNaN(tagId)) {
      return;
    }

    deleteTagFromCard(workspace?.id, {
      sid: row.sid,
      nmId: row.nmId,
      tagId,
    })
      .then(() => {
        setLocalTags((prev) => prev?.filter((t) => t.id !== tag.id));
        fetchTags();
      })
      .catch((error: Error) => {
        showToast(error.message, ToastType.Error);
      });
  }

  function getTagContent(tag: Tag) {
    return tag.name;
  }

  return (
    <Popover
      ref={popoverRef}
      trigger="click"
      placement="right"
      offset={8}
      className="fullWidth"
      content={
        <TagContent
          row={row}
          rowTags={localTags}
          onTagsUpdate={setLocalTags}
          onClose={() => popoverRef.current?.hide()}
        />
      }
    >
      <ChipList
        chips={localTags}
        maxLength={3}
        getKey={getTagKey}
        removeChip={handleRemoveTag}
        content={getTagContent}
      />
    </Popover>
  );
};

type TagPopoverProps = {
  row: UnitRow;
  rowTags: Tag[];
  onTagsUpdate: (tags: Tag[]) => void;
  onClose: () => void;
};

type TagItem = WbTag & SelectableItem;

const TagContent = ({ row, rowTags, onTagsUpdate, onClose }: TagPopoverProps) => {
  const { workspace } = useWorkspace();
  const { tags, fetchTags } = useTags();
  const { showToast } = useToast();

  useEffect(() => {
    fetchTags();
  }, [fetchTags]);

  const initialSelectedTagIds = useMemo(() => {
    return (rowTags || [])
      .map((tag) => {
        const foundTag = tags.find((t) => t.name === tag.name);
        return foundTag?.id;
      })
      .filter((id): id is number => id !== undefined);
  }, [rowTags, tags]);

  const [selectedTagIds, setSelectedTagIds] = useState<number[]>(initialSelectedTagIds);

  useEffect(() => {
    setSelectedTagIds(initialSelectedTagIds);
  }, [initialSelectedTagIds]);

  const tagItems: TagItem[] = useMemo(() => {
    return tags.map((tag) => ({
      ...tag,
      id: tag.id,
      name: tag.name,
    }));
  }, [tags]);

  const addNewTagHandler = async (name: string) => {
    if (!workspace || !name) {
      return;
    }
    await addNewTag(workspace.id, { name });
    fetchTags();
  };

  const updateTagHandler = async (tag: TagItem, newName: string) => {
    if (!workspace || !newName) {
      return;
    }
    await updateTag(workspace.id, { name: newName, id: tag.id });
    fetchTags();
  };

  const deleteTagHandler = async (tag: TagItem) => {
    if (!workspace) {
      return;
    }
    await deleteTag(workspace.id, { id: tag.id });
    fetchTags();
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
    if (!workspace || !tags) {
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
          const numericTagId = typeof tagId === 'string' ? Number(tagId) : tagId;
          if (isNaN(numericTagId)) continue;
          await deleteTagFromCard(workspace.id, {
            sid: row.sid,
            nmId: row.nmId,
            tagId: numericTagId,
          });
        }
        updatedSelectedTagIds = selectedTagIds.filter((id) => !tagsToRemove.includes(id));
        setSelectedTagIds(updatedSelectedTagIds);
      }

      const finalTagsToAdd = updatedSelectedTagIds.filter(
        (id) => !initialSelectedTagIds.includes(id),
      );

      if (finalTagsToAdd.length > 0) {
        await addTagsToCart(workspace.id, {
          sid: row.sid,
          nmId: row.nmId,
          tagIds: finalTagsToAdd,
        });
      }

      const updatedTags = updatedSelectedTagIds
        .map((id) => tags.find((t) => t.id === id))
        .filter((t): t is WbTag => Boolean(t))
        .map((t) => ({ id: String(t.id), name: t.name }));
      onTagsUpdate(updatedTags);
      fetchTags();
      onClose();
    } catch (error) {
      fetchTags();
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
    <>  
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
      </>
  );
};

export default TagsCell;

import { WbTag } from '@/api/api';
import SelectableItemsModal, {
  SelectableItem,
} from '@/components/baseTable/components/SelectableItemsModal';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import chipsStyles from '@/shared/ui/chips/ChipList.module.scss';
import Popover from '@/shared/ui/popover/PopoverWithTriggerRoot';
import { PopoverRef } from '@/shared/ui/popover/types';
import clsx from 'clsx';
import { OverflowList } from 'react-responsive-overflow-list';
import { useEffect, useMemo, useRef, useState } from 'react';
import useTags from './useTags';

interface TagListProps {
  list: Tag[];
  nmId: number;
  sid: string;
  onTagsChange?: () => void;
}

type Tag = {
  id: number | string;
  name: string;
};

function sortTagsForDisplay(tags: Tag[]) {
  return [...tags].sort((a, b) => a.name.length - b.name.length || a.name.localeCompare(b.name));
}

const TagList = ({ list, nmId, sid, onTagsChange }: TagListProps) => {
  const popoverRef = useRef<PopoverRef>(null);
  const [localTags, setLocalTags] = useState(sortTagsForDisplay(list || []));

  function updateLocalTags(tags: Tag[]) {
    setLocalTags(sortTagsForDisplay(tags));
  }

  useEffect(() => {
    updateLocalTags(list || []);
  }, [list]);

  return (
    <Popover
      ref={popoverRef}
      trigger="click"
      placement="right"
      offset={8}
      className="fullWidth"
      content={
        <TagContent
          list={localTags}
          sid={sid}
          nmId={nmId}
          onTagsUpdate={updateLocalTags}
          onTagsChange={onTagsChange}
          onClose={() => popoverRef.current?.hide()}
        />
      }
    >
      <div className={chipsStyles.cellWrapper}>
        <OverflowList
          className={clsx(chipsStyles.chipsCell, 'items-center', 'gap-0.75')}
          items={localTags}
          maxRows={2}
          renderItem={({ name }) => (
            <div className={clsx(chipsStyles.chipItem, 'mb-0!', 'mr-0!', 'py-0.75!', 'px-1.5!')}>
              <InfoTooltip
                text={name ?? ''}
                position="top"
                enabled={name != null}
                delay={500}
                parentClassName={chipsStyles.chipTooltipWrap}
                textWrap
              >
                <div className={chipsStyles.chipContent}>{name}</div>
              </InfoTooltip>
            </div>
          )}
          renderOverflow={(overflowItems) => (
            <div
              className={clsx(
                chipsStyles.chipItem,
                chipsStyles.infoChip,
                'mb-0!',
                'mr-0!',
                'py-0.75!',
                'px-1.5!',
              )}
            >
              <div>+{overflowItems.length}</div>
            </div>
          )}
        />
      </div>
    </Popover>
  );
};

type TagPopoverProps = TagListProps & {
  onTagsUpdate: (tags: Tag[]) => void;
  onClose: () => void;
};

type TagItem = WbTag & SelectableItem;
const TAG_MAX_LENGTH = 40;

const TagContent = ({ list, nmId, sid, onTagsUpdate, onTagsChange, onClose }: TagPopoverProps) => {
  const { workspace } = useWorkspace();
  const { tags, fetchTags, createTag, updateTag, deleteTag, batchUpdateCardTags } = useTags();
  const { showToast } = useToast();

  useEffect(() => {
    fetchTags();
  }, [fetchTags]);

  const initialSelectedTagIds = useMemo(() => {
    return (list || [])
      .map((tag) => (typeof tag.id === 'string' ? Number(tag.id) : tag.id))
      .filter((id): id is number => !isNaN(id));
  }, [list]);

  const [selectedTagIds, setSelectedTagIds] = useState<number[]>(initialSelectedTagIds);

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
    if (name.length > TAG_MAX_LENGTH) {
      showToast(
        `Название тега не должно быть длиннее ${TAG_MAX_LENGTH} символов`,
        ToastType.Warning,
      );
      return;
    }
    const created = await createTag({ name });
    if (created) {
      setSelectedTagIds((prev) => [...prev, created.id]);
      try {
        await batchUpdateCardTags({
          sid,
          nmId,
          tagIdsToRemove: [],
          tagIdsToAdd: [created.id],
        });
        onTagsUpdate([...list, { id: String(created.id), name: created.name }]);
        onTagsChange?.();
      } catch (error) {
        if (error instanceof Error) {
          showToast(error.message, ToastType.Error);
        }
      }
    }
  };

  const updateTagHandler = async (tag: TagItem, newName: string) => {
    if (!workspace || !newName) {
      return;
    }
    await updateTag({ name: newName, id: tag.id });
    const isOnCard = list.some((t) => Number(t.id) === Number(tag.id));
    if (isOnCard) {
      onTagsUpdate(
        list.map((t) => (Number(t.id) === Number(tag.id) ? { ...t, name: newName } : t)),
      );
    }
    onTagsChange?.();
  };

  const deleteTagHandler = async (tag: TagItem) => {
    if (!workspace) {
      return;
    }
    await deleteTag({ id: tag.id });
    setSelectedTagIds((prev) => prev.filter((id) => id !== tag.id));
    onTagsUpdate(list.filter((t) => Number(t.id) !== Number(tag.id)));
    onTagsChange?.();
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
      await batchUpdateCardTags({
        sid,
        nmId,
        tagIdsToRemove: tagsToRemove,
        tagIdsToAdd: selectedTagIds.filter((id) => !initialSelectedTagIds.includes(id)),
      });

      const updatedTags = selectedTagIds
        .map((id) => tags.find((t) => t.id === id))
        .filter((t): t is WbTag => Boolean(t))
        .map((t) => ({ id: String(t.id), name: t.name }));
      onTagsUpdate(updatedTags);
      onTagsChange?.();
      onClose();
    } catch (error) {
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
        addNewItemMaxLength={TAG_MAX_LENGTH}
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

export default TagList;

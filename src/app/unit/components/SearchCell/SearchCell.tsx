import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Row } from '@/components/baseTable/types';
import tagsStyles from '../TagsCell/tagsCell.module.scss';
import Popover from '@/shared/ui/popover/PopoverWithTriggerRoot';
import { PopoverRef } from '@/shared/ui/popover/types';
import {
  addSearchKey,
  deleteSearchKey,
  disableSearchKey,
  enableSearchKey,
  SearchKeyDto,
  SearchKeyType,
} from '@/api/api';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { useBaseTableContext } from '@/components/baseTable/BaseTableContext';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import SelectableItemsModal, { SelectableItem } from '@/components/baseTable/components/SelectableItemsModal';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';

type SelectableSearchKey = SearchKeyType & SelectableItem;

const SearchCell = ({ row }: { row: Row }) => {
  const { workspace } = useWorkspace();
  const { revalidateTags } = useBaseTableContext();
  const { showToast } = useToast();
  const allSearchKeyValues = row.searchKeys as unknown as SearchKeyDto[];
  const popoverRef = useRef<PopoverRef>(null);

  const [localSearchKeys, setLocalSearchKeys] = useState<SearchKeyDto[]>(allSearchKeyValues);

  useEffect(() => {
    setLocalSearchKeys(allSearchKeyValues);
  }, [allSearchKeyValues]);

  const items: SelectableSearchKey[] = useMemo(
    () =>
      (localSearchKeys as unknown as SearchKeyType[]).map((value) => {
        return {
          ...value,
          id: value.searchKey,
          name: value.searchKey,
        } as SelectableSearchKey;
      }),
    [localSearchKeys],
  );

  const initialSelectedItemIds = useMemo(
    () => items.filter((item) => item.isActive).map((item) => item.id),
    [items],
  );

  const [selectedItemIds, setSelectedItemIds] = useState<(string | number)[]>(initialSelectedItemIds);

  useEffect(() => {
    setSelectedItemIds(initialSelectedItemIds);
  }, [initialSelectedItemIds]);

  const addNewSearchKeyHandler = async (name: string) => {
    if (!workspace || !name) {
      return;
    }
    await addSearchKey(
      workspace.id,
      [{ nmId: row.nmId as number, searchKey: name }],
      row.sid as string,
    );

    const now = new Date().toISOString();
    const newDto: SearchKeyDto = {
      createdAt: now,
      updatedAt: now,
      nmId: String(row.nmId ?? ''),
      searchKey: name,
      sid: String(row.sid ?? ''),
      workspaceId: workspace.id,
      isActive: false,
    };

    setLocalSearchKeys((prev) => [...prev, newDto]);
  };

  const deleteSearchKeyHandler = async (item: SelectableSearchKey) => {
    if (!workspace) {
      return;
    }
    const originalValue = allSearchKeyValues.find((val) => val.searchKey === item.id) as SearchKeyDto;
    if (!originalValue) {
      return;
    }
    await deleteSearchKey(
      workspace.id,
      [{ searchKey: originalValue.searchKey, nmId: row.nmId as number }],
      row.sid as string,
    );
    setLocalSearchKeys((prev) => prev.filter((val) => val.searchKey !== originalValue.searchKey));
    setSelectedItemIds((prev) => prev.filter((id) => id !== item.id));
    revalidateTags();
  };

  const addItemToCart = async (items: SearchKeyType[], isActive: boolean) => {
    if (!workspace) {
      return;
    }
    if (isActive) {
      await disableSearchKey({ workspaceId: workspace.id, sid: row.sid as string }, items);
    } else {
      await enableSearchKey({ workspaceId: workspace.id, sid: row.sid as string }, items);
    }
  };

  const handleItemToggle = (item: SelectableSearchKey) => {
    setSelectedItemIds((prev) => {
      if (prev.includes(item.id)) {
        return prev.filter((id) => id !== item.id);
      } else {
        return [...prev, item.id];
      }
    });
  };

  const handleSave = async () => {
    if (!workspace) {
      popoverRef.current?.hide();
      return;
    }

    const itemsToEnable = selectedItemIds.filter((id) => !initialSelectedItemIds.includes(id));
    const itemsToDisable = initialSelectedItemIds.filter((id) => !selectedItemIds.includes(id));

    if (itemsToEnable.length === 0 && itemsToDisable.length === 0) {
      popoverRef.current?.hide();
      return;
    }

    try {
      for (const itemId of itemsToDisable) {
        const item = items.find((i) => i.id === itemId);
        if (item) {
          await addItemToCart([{ searchKey: item.searchKey, nmId: row.nmId }] as SearchKeyType[], true);
        }
      }

      for (const itemId of itemsToEnable) {
        const item = items.find((i) => i.id === itemId);
        if (item) {
          await addItemToCart([{ searchKey: item.searchKey, nmId: row.nmId }] as SearchKeyType[], false);
        }
      }

      setLocalSearchKeys((prev) =>
        prev.map((sk) => {
          if (itemsToEnable.includes(sk.searchKey)) {
            return { ...sk, isActive: true };
          }
          if (itemsToDisable.includes(sk.searchKey)) {
            return { ...sk, isActive: false };
          }
          return sk;
        }),
      );

      revalidateTags();
      popoverRef.current?.hide();
    } catch (error) {
      if (error instanceof Error) {
        showToast(error.message, ToastType.Error);
      }
    }
  };

  const handleCancel = () => {
    setSelectedItemIds(initialSelectedItemIds);
    popoverRef.current?.hide();
  };

  const isItemSelected = (item: SelectableSearchKey) => {
    return selectedItemIds.includes(item.id);
  };

  const currentSearchKeys = localSearchKeys.filter((el) => el.isActive);

  return (
    <Popover
      ref={popoverRef}
      trigger={'click'}
      placement={'right'}
      className={'fullWidth'}
      content={
        <SelectableItemsModal<SelectableSearchKey>
          title="Выберите или создайте новые запросы"
          searchPlaceholder="Поиск запроса"
          addNewItemLabel="Добавить новый запрос"
          items={items}
          selectedItemIds={selectedItemIds}
          isItemSelected={isItemSelected}
          getItemName={(item) => item.name}
          getItemId={(item) => item.id}
          onItemToggle={handleItemToggle}
          onAddNewItem={addNewSearchKeyHandler}
          onDeleteItem={deleteSearchKeyHandler}
          onSave={handleSave}
          onCancel={handleCancel}
          showSaveCancelButtons={true}
          disabledDuringEdit={true}
        />
      }
    >
      <InfoTooltip text={currentSearchKeys.map((el) => el.searchKey).join(', ')} position="right">
        <div className={tagsStyles.tagsCell}>
          <div className={tagsStyles.searchText}>
            {currentSearchKeys.map((el) => el.searchKey).join(', ')}
          </div>
        </div>
      </InfoTooltip>
    </Popover>
  );
};

export default SearchCell;


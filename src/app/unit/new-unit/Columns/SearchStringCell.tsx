import React, { useState } from 'react';
import { Row } from '@/components/baseTable/types';
import tagsStyles from './TagsCell/tagsCell.module.scss';
import Popover from '@/shared/ui/popover/PopoverWithTriggerRoot';
import {
  addSearchKey,
  deleteSearchKey,
  disableSearchKey,
  enableSearchKey,
  SearchKeyDto,
  SearchKeyType,
} from '@/api/api';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import MenuInnerContent from '@/app/unit/components/MenuInnerContent';
import { useBaseTableContext } from '@/components/baseTable/BaseTableContext';

const SearchStringCell = ({ row }: { row: Row }) => {
  const [showedMenu, setShowedMenu] = useState('');
  const { workspace } = useWorkspace();
  const [revalidateSearchKeys, setRevalidateSearchKeys] = useState(false);
  const allSearchKeyValues = row.searchKeys as unknown as SearchKeyDto[];
  const currentSearchKeys = allSearchKeyValues.filter((el) => el.isActive);
  const { revalidateTable } = useBaseTableContext();

  const addNewSearchKeyHandler = async (value: unknown) => {
    if (!workspace) {
      return;
    }
    await addSearchKey(
      workspace.id,
      [{ nmId: row.nmId as number, searchKey: value as string }],
      row.sid as string,
    );
    setRevalidateSearchKeys(!revalidateSearchKeys);
    revalidateTable();
  };

  const deleteSearchKeyHandler = async (value: SearchKeyDto) => {
    if (!workspace) {
      return;
    }
    await deleteSearchKey(
      workspace.id,
      [{ searchKey: value.searchKey, nmId: row.nmId as number }],
      row.sid as string,
    );
    setRevalidateSearchKeys(!revalidateSearchKeys);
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
    revalidateTable();
  };

  return (
    <Popover
      trigger={'click'}
      placement={'right'}
      className={'fullWidth'}
      content={
        <MenuInnerContent
          allValues={allSearchKeyValues}
          currentValues={currentSearchKeys}
          row={row}
          showedMenu={showedMenu}
          setShowedMenu={setShowedMenu}
          fieldName={'searchKey' as keyof SearchKeyDto}
          fieldId={'searchKey' as keyof SearchKeyDto}
          addNewItem={addNewSearchKeyHandler}
          deleteItem={deleteSearchKeyHandler}
          addItemToCart={addItemToCart}
          searchPlaceHolder={'Поиск запроса'}
          newItemLabel={'Добавить новый запрос'}
        />
      }
    >
      <div className={tagsStyles.tagsCell}>
        {currentSearchKeys.map((el) => el.searchKey).join(', ')}
      </div>
    </Popover>
  );
};

export default SearchStringCell;

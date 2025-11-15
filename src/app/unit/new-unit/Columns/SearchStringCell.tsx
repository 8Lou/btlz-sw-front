import React, { useEffect, useState } from 'react';
import { Row } from '@/components/baseTable/types';
import tagsStyles from './TagsCell/tagsCell.module.scss';
import Popover from '@/shared/ui/popover/PopoverWithTriggerRoot';
import { addSearchKey, deleteSearchKey, getSearchKeys, SearchKeyDto } from '@/api/api';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import PopoverWithMenu from '@/app/unit/components/PopoverWithMenu';

const SearchStringCell = ({ row }: { row: Row }) => {
  const [showedMenu, setShowedMenu] = useState('');
  const { workspace } = useWorkspace();
  const [currentSearchKeys, setCurrentSearchKeys] = useState<SearchKeyDto[]>([]);
  const [revalidateSearchKeys, setRevalidateSearchKeys] = useState(false);

  useEffect(() => {
    if (workspace) {
      getSearchKeys(workspace.id, row.sid as string, row.nmId as number).then((res) => {
        setCurrentSearchKeys(res);
      });
    }
  }, [workspace, row, revalidateSearchKeys]);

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

  return (
    <Popover
      trigger={'click'}
      placement={'bottom'}
      className={'fullWidth'}
      content={
        <PopoverWithMenu
          allValues={currentSearchKeys}
          currentValues={currentSearchKeys}
          row={row}
          showedMenu={showedMenu}
          setShowedMenu={setShowedMenu}
          fieldName={'searchKey' as keyof SearchKeyDto}
          fieldId={'id' as keyof SearchKeyDto}
          addNewItem={addNewSearchKeyHandler}
          deleteItem={deleteSearchKeyHandler}
          addItemToCart={() => null}
          searchPlaceHolder={'Поиск запроса'}
          newItemLabel={'Добавить новый запрос'}
        />
      }
    >
      <div className={tagsStyles.tagsCell} style={{ whiteSpace: 'normal' }}>
        {currentSearchKeys.map((el) => el.searchKey).join(', ')}
      </div>
    </Popover>
  );
};

export default SearchStringCell;

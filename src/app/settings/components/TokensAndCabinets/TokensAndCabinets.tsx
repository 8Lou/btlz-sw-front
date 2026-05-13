'use client';

import React, { useCallback, useMemo, useState } from 'react';
import Button from '@/shared/ui/button/Button';
import { deleteWbCabinetToken, updateWorkspace } from '@/api/api';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import Spinner from '@/shared/ui/spinner/Spinner';
import { ToastType } from '@/contexts/ToastContext/types';
import styles from './TokensAndCabinets.module.scss';
import { Select } from '@/shared/ui/select/Select';
import PlusIcon from '@/icons/PlusIcon';
import SettingsSectionSingleRow from '@/app/settings/components/SettingsSectionBlock/SettingsSectionSingleRow';
import { SimpleTable, type SimpleTableColumn, SortDirection } from '@/shared/ui/simple-table';
import { useTableSort } from '@/hooks/useTableSort';
import { sortTableData } from '@/utils/sortTableData';
import TrashIcon03 from '@/icons/TrashIcon03';
import AddTokenModal from './AddTokenModal';
import DeleteTokenModal from './DeleteTokenModal';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { useAuth } from '@/contexts/AuthContext';
import { canManageCabinetTokens, getActorRole } from '@/app/settings/permissions/roleAccess';
import { formatDisplayValue } from '@/utils/format';
import { UserRow } from '@/app/settings/types/types';
import { getAllCabinetsFromMembers } from '@/shared/utils/getAllCabinetsFromMembers';
import EditableInput from '@/shared/ui/editable-input';

enum TokenStatus {
  UNKNOWN = 'UNKNOWN',
  ACTIVE = 'ACTIVE',
}

export interface WbToken extends Record<string, unknown> {
  sid: string;
  name: string;
  tradeMark: string;
  status: TokenStatus;
  dateAdded: string;
  marketplace: string;
  token?: string;
}

interface TokensAndCabinetsProps {
  workspaceId: string;
  users: UserRow[];
  onTokensUpdated?: () => void;
}

export default function TokensAndCabinets({
  workspaceId,
  users,
  onTokensUpdated,
}: TokensAndCabinetsProps) {
  const { showToast } = useToast({ isShortVariant: false });
  const { workspace, loading: workspaceLoading, refresh, loadAllWorkspaces } = useWorkspace();
  const { user: currentUser } = useAuth();
  const [isAddTokenModalOpen, setIsAddTokenModalOpen] = useState(false);
  const [isDeleteTokenModalOpen, setIsDeleteTokenModalOpen] = useState(false);
  const [tokenValue, setTokenValue] = useState('');
  const [tokenToDelete, setTokenToDelete] = useState<string | null>(null);
  const { sortKey, sortDirection, handleSort } = useTableSort({
    initialSortKey: 'name',
    initialSortDirection: SortDirection.Asc,
  });
  const [selected, setSelected] = useState('option1');

  const allCabinets = useMemo(() => getAllCabinetsFromMembers(users), [users]);

  const wbTokens = useMemo(() => allCabinets.map(
      (cabinet): WbToken => ({
        sid: cabinet.sid,
        name: cabinet.name,
        tradeMark: '',
        status: TokenStatus.ACTIVE,
        dateAdded: cabinet.dateAdded || '',
        marketplace: cabinet.marketplace || 'Wildberries',
        token: cabinet.token,
      }),
    ), [allCabinets]);

  const actorRole = useMemo(
    () => getActorRole({ workspaceOwnerId: workspace?.ownerId, currentUserId: currentUser?.id }),
    [workspace?.ownerId, currentUser?.id],
  );
  const canManageTokens = useMemo(() => canManageCabinetTokens(actorRole), [actorRole]);

  const handleDeleteToken = useCallback(
    async (sid: string) => {
      if (!workspaceId) {
        showToast('Ошибка id пространства', ToastType.Error);

        return;
      }

      if (!canManageTokens) {
        showToast('Недостаточно прав', ToastType.Error);

        return;
      }

      try {
        await deleteWbCabinetToken(sid, workspaceId);
        showToast('Токен успешно деактивирован', ToastType.Access);
        refresh();
      } catch (error) {
        showToast(error instanceof Error ? error.message : 'Ошибка', ToastType.Error);
      }
    },
    [workspaceId, canManageTokens, showToast, refresh],
  );

  const closeTokenModal = () => {
    setIsAddTokenModalOpen(false);
    setTokenValue('');
  };

  const handleOpenDeleteModal = useCallback(
    (sid: string) => {
      if (!canManageTokens) {
        showToast('Недостаточно прав', ToastType.Error);

        return;
      }

      setTokenToDelete(sid);
      setIsDeleteTokenModalOpen(true);
    },
    [canManageTokens, showToast],
  );

  const handleCloseDeleteModal = useCallback(() => {
    setIsDeleteTokenModalOpen(false);
    setTokenToDelete(null);
  }, []);

  const handleOpenAddTokenModal = () => {
    if (!canManageTokens) {
      showToast('Недостаточно прав', ToastType.Error);

      return;
    }

    setIsAddTokenModalOpen(true);
  };

  const handleConfirmDelete = useCallback(async () => {
    if (!tokenToDelete) return;

    await handleDeleteToken(tokenToDelete);
    handleCloseDeleteModal();
  }, [tokenToDelete, handleDeleteToken, handleCloseDeleteModal]);

  const handleTokenValueChange = (value: string) => {
    setTokenValue(value);
  };

  const formatDate = useCallback((value?: string) => {
    if (!value) {
      return '—';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return new Intl.DateTimeFormat('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(date);
  }, []);

  const getMarketplace = useCallback((token: WbToken) => token.marketplace ?? '—', []);

  const getTokenValue = useCallback((token: WbToken) => (token.token as string) || token.sid, []);

  const getCabinetNamesForToken = useCallback(
    (token: WbToken): string[] => {
      const cabinet = allCabinets.find((cab) => cab.sid === token.sid);

      return cabinet ? [cabinet.name] : [];
    },
    [allCabinets],
  );

  const columnsDefinition: SimpleTableColumn<WbToken>[] = useMemo(
    () => [
      {
        key: 'dateAdded',
        title: 'Дата добавления',
        sortable: true,
        align: 'left',
        width: '191px',
        sortAccessor: (token) => {
          if (token.dateAdded) {
            const date = new Date(token.dateAdded);

            return Number.isNaN(date.getTime()) ? token.dateAdded : date.getTime();
          }

          return null;
        },
        render: (token) => (
          <div className={styles.field}>{formatDate(token.dateAdded as string | undefined)}</div>
        ),
      },
      {
        key: 'marketplace',
        title: 'Маркетплейс',
        sortable: true,
        align: 'left',
        width: '156px',
        sortAccessor: (token) => getMarketplace(token),
        render: (token) => <div className={styles.field}>{getMarketplace(token)}</div>,
      },
      {
        key: 'cabinets',
        title: 'Юр. лицо',
        sortable: true,
        width: '230px',
        align: 'left',
        sortAccessor: (token: WbToken) => {
          const cabinetNames = getCabinetNamesForToken(token);

          return cabinetNames.join(', ').toLowerCase();
        },
        render: (token: WbToken) => {
          const cabinetNames = getCabinetNamesForToken(token);
          const label = formatDisplayValue(cabinetNames);

          return <div className={styles.field}>{label}</div>;
        },
      },
      {
        key: 'tokenValue',
        title: 'Токен',
        sortable: true,
        align: 'left',
        width: '100%',
        sortAccessor: (token) => getTokenValue(token),
        render: (token) => {
          const value = getTokenValue(token);

          return (
            <span className={styles.tokenCell} title={value}>
              {value}
            </span>
          );
        },
      },
      {
        key: 'actions',
        title: 'Действия',
        align: 'right',
        width: '151px',
        render: (token) => (
          <Button
            variant="link"
            size="sm"
            onClick={() => handleOpenDeleteModal(token.sid)}
            disabled={token.status === TokenStatus.UNKNOWN || !canManageTokens}
          >
            <TrashIcon03 />
          </Button>
        ),
      },
    ],
    [
      formatDate,
      getMarketplace,
      getTokenValue,
      handleOpenDeleteModal,
      canManageTokens,
      getCabinetNamesForToken,
    ],
  );

  const sortedTokens = useMemo(
    () => sortTableData(wbTokens, columnsDefinition, sortKey, sortDirection),
    [wbTokens, sortKey, sortDirection, columnsDefinition],
  );

  const handleUpdateName = useCallback(
    async (newName: string) => {
      if (!workspaceId || !workspace) {
        showToast('Ошибка: рабочее пространство не найдено', ToastType.Error);

        return;
      }

      if (!canManageTokens) {
        showToast('Недостаточно прав', ToastType.Error);

        return;
      }

      try {
        await updateWorkspace(workspaceId, { name: newName });
        showToast('Название успешно обновлено', ToastType.Access);
        await Promise.all([refresh(), loadAllWorkspaces()]);
      } catch (error) {
        showToast(
          error instanceof Error ? error.message : 'Ошибка обновления названия',
          ToastType.Error,
        );
      }
    },
    [workspaceId, workspace, canManageTokens, showToast, refresh, loadAllWorkspaces],
  );

  return (
    <>
      <SettingsSectionSingleRow
        left={
          <>
            <EditableInput
              value={workspace?.name || ''}
              onSave={handleUpdateName}
              placeholder="Введите название"
              disabled={!canManageTokens}
            />
            <Select value="Wildberries" onChange={() => {}} options={['Wildberries']} width={200} />
          </>
        }
        right={
          <Button
            variant="primary"
            size="md"
            disabled={!canManageTokens}
            leftIcon={<PlusIcon color="white" />}
            onClick={handleOpenAddTokenModal}
          >
            Добавить токен
          </Button>
        }
      />
      <div>
        <div>
          {workspaceLoading ? (
            <div className={styles.loadingCellContent}>
              <Spinner />
            </div>
          ) : (
            <SimpleTable
              columns={columnsDefinition}
              data={sortedTokens}
              sortKey={sortKey}
              sortDirection={sortDirection}
              onSort={handleSort}
              className={styles.table}
              emptyText="Токены не найдены"
              rowKey={(row) => row.sid}
            />
          )}
        </div>
      </div>
      <AddTokenModal
        isOpen={isAddTokenModalOpen}
        selectedMarketplace={selected}
        onSelectMarketplace={setSelected}
        tokenValue={tokenValue}
        onTokenChange={handleTokenValueChange}
        workspaceId={workspaceId}
        canManageTokens={canManageTokens}
        onSuccess={async () => {
          await refresh();

          if (onTokensUpdated) {
            onTokensUpdated();
          }
        }}
        onClose={closeTokenModal}
      />
      <DeleteTokenModal
        isOpen={isDeleteTokenModalOpen}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}

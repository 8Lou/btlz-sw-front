'use client';

import React, { useCallback, useMemo, useState } from 'react';
import Button from '@/shared/ui/button/Button';
import { addWbCabinetToken, deleteWbCabinetToken } from '@/api/api';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import Spinner from '@/shared/ui/spinner/Spinner';
import { ToastType } from '@/contexts/ToastContext/types';
import styles from './TokensAndCabinets.module.scss';
import { Select } from '@/shared/ui/select/Select';
import PlusIcon from '@/public/images/icons/PlusIcon';
import { SimpleTable, type SimpleTableColumn, SortDirection } from '@/shared/ui/simple-table';
import TrashIcon03 from '@/public/images/icons/TrashIcon03';
import AddTokenModal from './AddTokenModal';
import DeleteTokenModal from './DeleteTokenModal';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { useAuth } from '@/contexts/AuthContext';
import { canManageCabinetTokens, getActorRole } from '@/app/settings/permissions/roleAccess';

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
}

export default function TokensAndCabinets({ workspaceId }: TokensAndCabinetsProps) {
  const { showToast } = useToast();
  const { workspace, loading: workspaceLoading, refresh } = useWorkspace();
  const { user: currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [isAddTokenModalOpen, setIsAddTokenModalOpen] = useState(false);
  const [isDeleteTokenModalOpen, setIsDeleteTokenModalOpen] = useState(false);
  const [tokenValue, setTokenValue] = useState('');
  const [tokenToDelete, setTokenToDelete] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState<string>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>(SortDirection.Asc);
  const [selected, setSelected] = useState('option1');

  const wbTokens = useMemo(() => {
    if (!workspace?.wbCabinet) return [];
    return workspace.wbCabinet.map((token): WbToken => ({
      ...token,
      status: (token.status === 'ACTIVE' ? TokenStatus.ACTIVE : TokenStatus.UNKNOWN) as TokenStatus,
      dateAdded: (token as WbToken).dateAdded || '',
      marketplace: (token as WbToken).marketplace || 'Wildberries',
    }));
  }, [workspace?.wbCabinet]);

  const actorRole = useMemo(
    () => getActorRole({ workspaceOwnerId: workspace?.ownerId, currentUserId: currentUser?.id }),
    [workspace?.ownerId, currentUser?.id],
  );
  const canManageTokens = useMemo(() => canManageCabinetTokens(actorRole), [actorRole]);

  const handleAddToken = useCallback(async () => {
    if (!canManageTokens) return showToast('Недостаточно прав', ToastType.Error);
    if (!tokenValue) return showToast('Введите пожалуйста токен', ToastType.Error);
    if (!workspaceId) return showToast('Ошибка id пространства', ToastType.Error);
    try {
      setLoading(true);
      await addWbCabinetToken(tokenValue, workspaceId);
      showToast('Токен успешно добавлен', ToastType.Access);
      setIsAddTokenModalOpen(false);
      setTokenValue('');
      refresh();
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Ошибка', ToastType.Error);
    } finally {
      setLoading(false);
    }
  }, [canManageTokens, tokenValue, workspaceId, showToast, refresh]);

  const handleDeleteToken = useCallback(async (sid: string) => {
    if (!workspaceId) {
      showToast('Ошибка id пространства', ToastType.Error);
      return;
    }
    if (!canManageTokens) {
      showToast('Недостаточно прав', ToastType.Error);
      return;
    }
    try {
      setLoading(true);
      await deleteWbCabinetToken(sid, workspaceId);
      showToast('Токен успешно деактивирован', ToastType.Access);
      refresh();
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Ошибка', ToastType.Error);
    } finally {
      setLoading(false);
    }
  }, [workspaceId, canManageTokens, showToast, refresh]);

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

  const handleConfirmDelete = useCallback(async () => {
    if (!tokenToDelete) return;
    await handleDeleteToken(tokenToDelete);
    handleCloseDeleteModal();
  }, [tokenToDelete, handleDeleteToken, handleCloseDeleteModal]);

  const handleTokenValueChange = (value: string) => {
    setTokenValue(value);
  };

  const handleSort = useCallback(
    (key: string) => {
      if (sortKey === key) {
        setSortDirection((prev) => (prev === SortDirection.Asc ? SortDirection.Desc : SortDirection.Asc));
        return;
      }

      setSortKey(key);
      setSortDirection(SortDirection.Asc);
    },
    [sortKey],
  );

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

  const getMarketplace = useCallback(
    (token: WbToken) => token.marketplace || '—',
    [],
  );

  const getTokenValue = useCallback((token: WbToken) => (token.token as string) || token.sid, []);

  const columnsDefinition: SimpleTableColumn<WbToken>[] = useMemo(
    () => [
      {
        key: 'dateAdded',
        title: 'Дата добавления',
        sortable: true,
        align: 'left',
        width: '200px',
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
        width: '200px',
        sortAccessor: (token) => getMarketplace(token),
        render: (token) => <div className={styles.field}>{getMarketplace(token)}</div>,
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
        width: '89px',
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
    [formatDate, getMarketplace, getTokenValue, handleOpenDeleteModal, canManageTokens],
  );

  const sortedTokens = useMemo(() => {
    const tokensCopy = [...wbTokens];
    const column = columnsDefinition.find((col) => col.key === sortKey && col.sortable);
    if (!column) {
      return tokensCopy;
    }

    const accessor = column.sortAccessor
      ? column.sortAccessor
      : (row: WbToken) => row[column.key as keyof WbToken];

    const toComparable = (value: unknown): string | number => {
      if (value === null || value === undefined) {
        return '';
      }

      if (value instanceof Date) {
        return value.getTime();
      }

      if (typeof value === 'number') {
        return value;
      }

      if (typeof value === 'string') {
        return value.toLowerCase();
      }

      if (typeof value === 'object') {
        const primitive = (value as { valueOf: () => unknown }).valueOf?.();
        if (primitive !== value) {
          return toComparable(primitive);
        }
      }

      return String(value);
    };

    return tokensCopy.sort((a, b) => {
      const aValue = toComparable(accessor(a));
      const bValue = toComparable(accessor(b));

      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortDirection === SortDirection.Asc ? aValue - bValue : bValue - aValue;
      }

      return sortDirection === SortDirection.Asc
        ? String(aValue).localeCompare(String(bValue))
        : String(bValue).localeCompare(String(aValue));
    });
  }, [wbTokens, sortKey, sortDirection, columnsDefinition]);

  return (
    <>
      <div className={styles.controls}>
        <Select value="Wildberries" onChange={() => {}} options={['Wildberries']} width={200} />
        <div className={styles.addTokenBtn}>
          <Button
            variant="primary"
            size="xs"
            disabled={!canManageTokens}
            onClick={() => {
              if (!canManageTokens) {
                showToast('Недостаточно прав', ToastType.Error);
                return;
              }
              setIsAddTokenModalOpen(true);
            }}
          >
            <PlusIcon width={15} height={15} color="white" />
            Добавить токен
          </Button>
        </div>
      </div>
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
        loading={loading}
        onSubmit={handleAddToken}
        onClose={closeTokenModal}
      />
      <DeleteTokenModal isOpen={isDeleteTokenModalOpen} onClose={handleCloseDeleteModal} onConfirm={handleConfirmDelete} />
    </>
  );
}

'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Button from '@/shared/ui/button/Button';
import { addWbCabinetToken, deleteWbCabinetToken, getWorkspaceByID } from '@/api/api';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import Spinner from '@/shared/ui/spinner/Spinner';
import { ToastType } from '@/contexts/ToastContext/types';
import styles from './TokensAndCabinets.module.scss';
import { Select } from '@/shared/ui/select/Select';
import PlusIcon from '@/public/images/icons/PlusIcon';
import { SimpleTable, type SimpleTableColumn } from '@/shared/ui/simple-table';
import TrashIcon03 from '@/public/images/icons/TrashIcon03';
import AddTokenModal from './AddTokenModal';
import DeleteTokenModal from './DeleteTokenModal';

interface Workspace {
  id: number;
  name: string;
  description: string;
  slug: string;
  image: string | null;
  ownerId: number;
  createdAt: string;
  updatedAt: string;
  wbCabinet?: WbToken[];
}

interface WorkspaceResponse {
  success: boolean;
  message: string;
  data: Workspace;
}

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
  const [loading, setLoading] = useState(false);
  const [isAddTokenModalOpen, setIsAddTokenModalOpen] = useState(false);
  const [isDeleteTokenModalOpen, setIsDeleteTokenModalOpen] = useState(false);
  const [tokenValue, setTokenValue] = useState('');
  const [tokenToDelete, setTokenToDelete] = useState<string | null>(null);
  const [wbTokens, setWbTokens] = useState<WbToken[]>([]);
  const [isTokensLoading, setIsTokensLoading] = useState(true);
  const [tokensChanged, setTokensChanged] = useState(0);
  const [sortKey, setSortKey] = useState<string>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [selected, setSelected] = useState('option1');
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchWorkspaceData = async () => {
      if (!workspaceId) return;
      try {
        setIsTokensLoading(true);
        const workspace = await getWorkspaceByID<WorkspaceResponse>(workspaceId);
        const tokens = (workspace.data.wbCabinet || []).map((token): WbToken => ({
          ...token,
          status: (token.status === 'ACTIVE' ? TokenStatus.ACTIVE : TokenStatus.UNKNOWN) as TokenStatus,
          dateAdded: (token as WbToken).dateAdded || (token as WbToken).dateAdded || '',
          marketplace: (token as WbToken).marketplace || 'Wildberries',
        }));
        setWbTokens(tokens);
      } catch (e: unknown) {
        setError(true);
        if (e instanceof Error) {
          showToast(e.message, ToastType.Error);
        } else {
          showToast('Произошла неизвестная ошибка', ToastType.Error);
        }
      } finally {
        setIsTokensLoading(false);
      }
    };

    fetchWorkspaceData();
  }, [workspaceId, tokensChanged]);

  const handleAddToken = useCallback(async () => {
    if (!tokenValue) return showToast('Введите пожалуйста токен', ToastType.Error);
    if (!workspaceId) return showToast('Ошибка id пространства', ToastType.Error);
    try {
      setLoading(true);
      await addWbCabinetToken(tokenValue, workspaceId);
      showToast('Токен успешно добавлен', ToastType.Access);
      setIsAddTokenModalOpen(false);
      setTokenValue('');
      setTokensChanged((prev) => prev + 1);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Ошибка', ToastType.Error);
    } finally {
      setLoading(false);
    }
  }, [tokenValue, workspaceId, showToast]);

  const handleDeleteToken = useCallback(async (sid: string) => {
    try {
      setLoading(true);
      await deleteWbCabinetToken(sid);
      setWbTokens((prev) => prev.filter((token) => token.sid !== sid));
      showToast('Токен успешно деактивирован', ToastType.Access);
      setTokensChanged((prev) => prev + 1);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Ошибка', ToastType.Error);
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const closeTokenModal = () => {
    setIsAddTokenModalOpen(false);
    setTokenValue('');
  };

  const handleOpenDeleteModal = useCallback((sid: string) => {
    setTokenToDelete(sid);
    setIsDeleteTokenModalOpen(true);
  }, []);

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
        setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
        return;
      }

      setSortKey(key);
      setSortDirection('asc');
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
            disabled={token.status === TokenStatus.UNKNOWN}
          >
            <TrashIcon03 />
          </Button>
        ),
      },
    ],
    [formatDate, getMarketplace, getTokenValue, handleOpenDeleteModal],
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
        return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
      }

      return sortDirection === 'asc'
        ? String(aValue).localeCompare(String(bValue))
        : String(bValue).localeCompare(String(aValue));
    });
  }, [wbTokens, sortKey, sortDirection, columnsDefinition]);

  return (
    <>
      <div className={styles.controls}>
        <Select value="Wildberries" onChange={() => {}} options={['Wildberries']} width={200} />
        <div className={styles.addTokenBtn}>
          <Button variant="primary" size="xs" onClick={() => setIsAddTokenModalOpen(true)}>
            <PlusIcon width={15} height={15} color="white" />
            Добавить токен
          </Button>
        </div>
      </div>
      <div>
        <div>
          {isTokensLoading ? (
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
        error={error}
        loading={loading}
        onSubmit={handleAddToken}
        onClose={closeTokenModal}
      />
      <DeleteTokenModal isOpen={isDeleteTokenModalOpen} onClose={handleCloseDeleteModal} onConfirm={handleConfirmDelete} />
    </>
  );
}

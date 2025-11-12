'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Button from '@/shared/ui/button/Button';
import Modal from '@/shared/ui/modal/Modal';
import { addWbCabinetToken, deleteWbCabinetToken, getWorkspaceByID } from '@/api/api';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import Spinner from '@/shared/ui/spinner/Spinner';
import { ToastType } from '@/contexts/ToastContext/types';
import styles from './TokensAndCabinets.module.scss';
import { Select } from '@/shared/ui/select/Select';
import PlusIcon from '@/public/images/icons/PlusIcon';
import { SimpleTable, type SimpleTableColumn } from '@/shared/ui/simple-table';
import TrashIcon03 from '@/public/images/icons/TrashIcon03';
import Radio from '@/shared/ui/radio/Radio';
import Textarea from '@/shared/ui/textarea/Textarea';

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
}

interface WbToken extends Record<string, unknown> {
  sid: string;
  name: string;
  tradeMark: string;
  status: TokenStatus;
  createdAt?: string;
  marketplace?: string;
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
        setWbTokens(workspace.data.wbCabinet || []);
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

  const handleAddToken = async () => {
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
  };

  const handleDeleteToken = async (sid: string) => {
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
  };

  const closeTokenModal = () => {
    setIsAddTokenModalOpen(false);
    setTokenValue('');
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
    (token: WbToken) => token.marketplace || token.name || '—',
    [],
  );

  const getTokenValue = useCallback((token: WbToken) => (token.token as string) || token.sid, []);

  const columnsDefinition: SimpleTableColumn<WbToken>[] = useMemo(
    () => [
      {
        key: 'createdAt',
        title: 'Дата добавления',
        sortable: true,
        align: 'left',
        width: '200px',
        sortAccessor: (token) => {
          if (token.createdAt) {
            const date = new Date(token.createdAt);
            return Number.isNaN(date.getTime()) ? token.createdAt : date.getTime();
          }
          return null;
        },
        render: (token) => formatDate(token.createdAt as string | undefined),
      },
      {
        key: 'marketplace',
        title: 'Маркетплейс',
        sortable: true,
        align: 'left',
        width: '200px',
        sortAccessor: (token) => getMarketplace(token),
        render: (token) => getMarketplace(token),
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
            onClick={() => {
              setTokenToDelete(token.sid);
              setIsDeleteTokenModalOpen(true);
            }}
            disabled={token.status === TokenStatus.UNKNOWN}
          >
            <TrashIcon03 />
          </Button>
        ),
      },
    ],
    [formatDate, getMarketplace, getTokenValue],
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
      <Modal
        isOpen={isAddTokenModalOpen}
        additionalButtonsTop={
          <div className={styles.modalActions}>
            <div className={styles.modalActionsClose}>
              <Button variant="outline" onClick={closeTokenModal}>
                Отмена
              </Button>
            </div>
            <div className={styles.modalActionsAdd}>
              <Button variant="primary" onClick={handleAddToken}>
                {loading ? <Spinner /> : 'Добавить'}
              </Button>
            </div>
          </div>
        }
        title="Новый токен"
      >
        <div className={styles.modalContent}>
          <div className={styles.radioGroup}>
            <Radio
              id="option1"
              name="choice"
              value="option1"
              label="Wildberries"
              checked={selected === 'option1'}
              onChange={(e) => setSelected(e.target.value)}
            />
            <Radio
              id="option2"
              name="choice"
              value="option2"
              label="OZON"
              checked={selected === 'option2'}
              onChange={(e) => setSelected(e.target.value)}
              disabled={true}
            />
          </div>
          <div className={styles.modalField}>
            <Textarea
              error={error}
              placeholder="Введите токен"
              value={tokenValue}
              onChange={(e) => setTokenValue(e.target.value.replace(/\s/g, ''))}
              rows={4}
              required
              onKeyDown={(e) => {
                if (e.key === ' ') {
                  e.preventDefault();
                }
              }}
              onPaste={(e) => {
                e.preventDefault();
                const text = e.clipboardData.getData('text').replace(/\s/g, '');
                setTokenValue(tokenValue + text);
              }}
            />
          </div>
        </div>
      </Modal>
      <Modal
        isOpen={isDeleteTokenModalOpen}
        onClose={() => {
          setIsDeleteTokenModalOpen(false);
          setTokenToDelete(null);
        }}
        title="Деактивировать токен"
      >
        <div className={styles.modalContent}>
          <p className={styles.modalText}>
            Вы уверены, что хотите деактивировать этот токен? Это действие нельзя отменить.
          </p>
          <div className={styles.modalActions}>
            <Button
              variant="outline"
              onClick={() => {
                setIsDeleteTokenModalOpen(false);
                setTokenToDelete(null);
              }}
            >
              Отмена
            </Button>
            <Button
              variant="primary"
              onClick={async () => {
                if (tokenToDelete) {
                  await handleDeleteToken(tokenToDelete);
                  setIsDeleteTokenModalOpen(false);
                  setTokenToDelete(null);
                }
              }}
              className={styles.deleteButtonRed}
            >
              Деактивировать
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

'use client';

import React, { useCallback, useMemo, useState } from 'react';
import styles from './UsersAndRoles.module.scss';
import SimpleTable, { SimpleTableColumn } from '@/shared/ui/simple-table/SimpleTable';
import { mockUsersData, UserRow } from '../../mocks/mockUsersData';
import { createTableColumns } from './tableColumns';
import Input from '@/shared/ui/input/Input';
import { Select } from '@/shared/ui/select/Select';
import Button from '@/shared/ui/button/Button';
import PlusIcon from '@/public/images/icons/PlusIcon';
import SearchIcon from '@/public/images/icons/SearchIcon';
import AddNewUserModal from '@/app/settings/components/AddNewUserModal/AddNewUserModal';
import ConfirmAddNewUserModal from '@/app/settings/components/ConfirmAddNewUserModal/ConfirmAddNewUserModal';

const allCabinets = ['Wildberries', 'Ozon', 'Все'];
const allSections = [
  'Название раздела 1',
  'Название раздела 2',
  'Название раздела 3',
  'Название раздела 4',
];
const allSKU = [
  '3456345664543',
  '234523525235',
  '456789567890',
  '123456789012',
  '789654321987',
  '345636346346',
  '678965432345',
];

export default function UsersAndRoles() {
  const [sortKey, setSortKey] = useState<string>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [users, setUsers] = useState<UserRow[]>(mockUsersData);
  const [openPopovers, setOpenPopovers] = useState<Record<string, boolean>>({});
  const [openModalAddUser, setOpenModalAddUser] = useState<boolean>(false);
  const [openModalConfirmAddUser, setOpenModalConfirmAddUser] = useState<boolean>(false);

  const formatDisplayValue = useCallback((values: string[], maxVisible: number = 2) => {
    if (values.length === 0) return '';
    if (values.includes('Все')) return 'Все';
    if (values.length <= maxVisible) {
      return values.join(', ');
    }
    return `${values.slice(0, maxVisible).join(', ')}, +${values.length - maxVisible}`;
  }, []);

  const getRoleClassName = useCallback((role: UserRow['role']) => {
    switch (role) {
      case 'Владелец':
        return styles.roleOwner;
      case 'Администратор':
        return styles.roleAdmin;
      case 'Наблюдатель':
        return styles.roleObserver;
      case 'Редактор':
        return styles.roleEditor;
      default:
        return '';
    }
  }, []);

  const handleCabinetsChange = useCallback((userId: string, newCabinets: string[]) => {
    setUsers((prevUsers) =>
      prevUsers.map((user) => (user.id === userId ? { ...user, cabinets: newCabinets } : user)),
    );
  }, []);

  const handleSectionsChange = useCallback((userId: string, newSections: string[]) => {
    setUsers((prevUsers) =>
      prevUsers.map((user) => (user.id === userId ? { ...user, sections: newSections } : user)),
    );
  }, []);

  const handleSKUChange = useCallback((userId: string, newSKU: string[]) => {
    setUsers((prevUsers) =>
      prevUsers.map((user) => (user.id === userId ? { ...user, sku: newSKU } : user)),
    );
  }, []);

  const handleRoleChange = useCallback((userId: string, newRole: UserRow['role']) => {
    setUsers((prevUsers) =>
      prevUsers.map((user) => (user.id === userId ? { ...user, role: newRole } : user)),
    );
  }, []);

  const handleDelete = useCallback((userId: string) => {
    setUsers((prevUsers) => prevUsers.filter((user) => user.id !== userId));
  }, []);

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

  const columns: SimpleTableColumn<UserRow>[] = useMemo(
    () =>
      createTableColumns({
        openPopovers,
        setOpenPopovers,
        formatDisplayValue,
        getRoleClassName,
        handleCabinetsChange,
        handleSectionsChange,
        handleSKUChange,
        handleRoleChange,
        handleDelete,
        allCabinets,
        allSections,
        allSKU,
      }),
    [
      openPopovers,
      formatDisplayValue,
      getRoleClassName,
      handleCabinetsChange,
      handleSectionsChange,
      handleSKUChange,
      handleRoleChange,
      handleDelete,
    ],
  );

  const sortedUsers = useMemo(() => {
    const usersCopy = [...users];
    const column = columns.find((col) => col.key === sortKey && col.sortable);
    if (!column) {
      return usersCopy;
    }

    const accessor = column.sortAccessor
      ? column.sortAccessor
      : (row: UserRow) => row[column.key as keyof UserRow];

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

    return usersCopy.sort((a, b) => {
      const aValue = toComparable(accessor(a));
      const bValue = toComparable(accessor(b));

      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
      }

      return sortDirection === 'asc'
        ? String(aValue).localeCompare(String(bValue))
        : String(bValue).localeCompare(String(aValue));
    });
  }, [users, sortKey, sortDirection, columns]);

  return (
    <div className={styles.container}>
      <div className={styles.panelControl}>
        <div className={styles.panelControlInput}>
          <Input placeholder="Поиск по имени/email" prefixIcon={<SearchIcon width={16} height={16} />} />
        </div>
        <Select value="Все роли" onChange={() => {}} options={['Все роли']} className={styles.panelControlSelect} />
        <Select value="Все кабинеты" onChange={() => {}} options={['Все кабинеты']} className={styles.panelControlSelect} />
        <Select value="Все разделы" onChange={() => {}} options={['Все разделы']} className={styles.panelControlSelect} />
        <Select value="Все SKU" onChange={() => {}} options={['Все SKU']} className={styles.panelControlSelect} />
        <Button size='xs' className={styles.panelControlButton} onClick={() => setOpenModalAddUser(!openModalAddUser)}>
          <PlusIcon color="white" />
          Добавить пользователя
        </Button>
      </div>
      <SimpleTable<UserRow>
        columns={columns}
        data={sortedUsers}
        sortKey={sortKey}
        sortDirection={sortDirection}
        onSort={handleSort}
      />
      <AddNewUserModal isOpen={openModalAddUser} onClose={setOpenModalAddUser} setOpenModalConfirmAddUser={setOpenModalConfirmAddUser}/>
      <ConfirmAddNewUserModal isOpen={openModalConfirmAddUser} onClose={setOpenModalConfirmAddUser}/>
    </div>
  );
}

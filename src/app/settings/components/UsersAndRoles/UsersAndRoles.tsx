'use client';

import React, { useCallback, useMemo, useState } from 'react';
import styles from './UsersAndRoles.module.scss';
import SimpleTable, { SimpleTableColumn } from '@/shared/ui/simple-table/SimpleTable';
import { useTableSort } from '@/hooks/useTableSort';
import { createTableColumns } from './tableColumns';
import Input from '@/shared/ui/input/Input';
import { Select } from '@/shared/ui/select/Select';
import Button from '@/shared/ui/button/Button';
import PlusIcon from '@/icons/PlusIcon';
import SearchIcon from '@/icons/SearchIcon';
import SettingsSectionSingleRow from '@/app/settings/components/SettingsSectionBlock/SettingsSectionSingleRow';
import AddNewUserModal from '@/app/settings/components/AddNewUserModal/AddNewUserModal';
import ConfirmAddNewUserModal from '@/app/settings/components/ConfirmAddNewUserModal/ConfirmAddNewUserModal';
import { deleteWorkspaceMember, updateAdminCabinets } from '@/api/api';
import { Role, UserRow, Cabinet } from '@/app/settings/types/types';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import { getRoleLabel } from '@/utils/getRoleLabel';
import { formatDisplayValue } from '@/utils/format';
import { sortTableData } from '@/utils/sortTableData';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { useAuth } from '@/contexts/AuthContext';
import {
  canEditCabinetAssignments,
  canDeleteWorkspaceMember,
  canInviteUsers,
  getActorRole,
  hasCabinetAccess,
} from '@/app/settings/permissions/roleAccess';
import ConfirmDeleteModal from '@/shared/ui/modal/ConfirmDeleteModal';
import { ResponseMessage } from '@/shared/types/types';
import { getAllCabinetsFromMembers } from '@/shared/utils/getAllCabinetsFromMembers';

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

interface UsersAndRolesProps {
  users: UserRow[];
  setUsers: React.Dispatch<React.SetStateAction<UserRow[]>>;
  workspaceId?: string;
}

export default function UsersAndRoles({ users, setUsers, workspaceId }: UsersAndRolesProps) {
  const { sortKey, sortDirection, handleSort } = useTableSort();
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('__ALL_ROLES__');
  const [cabinetFilter, setCabinetFilter] = useState<string>('__ALL_CABINETS__');
  const [openPopovers, setOpenPopovers] = useState<Record<string, boolean>>({});
  const [openModalAddUser, setOpenModalAddUser] = useState<boolean>(false);
  const [openModalConfirmAddUser, setOpenModalConfirmAddUser] = useState<boolean>(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [userIdToDelete, setUserIdToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const { showToast } = useToast();
  const { workspace } = useWorkspace();
  const { user: currentUser } = useAuth();

  const allCabinetsData = useMemo(() => getAllCabinetsFromMembers(users), [users]);

  const cabinetMap = useMemo<Map<string, string>>(() => {
    const map = new Map<string, string>();
    allCabinetsData.forEach((cabinet) => {
      map.set(cabinet.name, cabinet.sid);
    });
    return map;
  }, [allCabinetsData]);

  const allCabinets = useMemo<string[]>(() => {
    return allCabinetsData.map((cabinet) => cabinet.name);
  }, [allCabinetsData]);

  const actorRole = useMemo(
    () => getActorRole({ workspaceOwnerId: workspace?.ownerId, currentUserId: currentUser?.id }),
    [workspace?.ownerId, currentUser?.id],
  );
  const canInvite = useMemo(() => canInviteUsers(actorRole), [actorRole]);
  const canDeleteRow = useCallback(
    (row: UserRow) => canDeleteWorkspaceMember({ actorRole, targetRole: row.role }),
    [actorRole],
  );

  const roleOptions = useMemo(() => ['__ALL_ROLES__', Role.Owner, Role.Admin], []);
  const cabinetOptions = useMemo(
    () => (allCabinets.length > 0 ? ['__ALL_CABINETS__', ...allCabinets] : ['__ALL_CABINETS__']),
    [allCabinets],
  );

  const getRoleClassName = useCallback((role: UserRow['role']) => {
    switch (role) {
      case Role.Owner:
        return styles.roleOwner;
      case Role.Admin:
        return styles.roleAdmin;
      // TODO wait full version role model
      // case 'Наблюдатель':
      //   return styles.roleObserver;
      // case 'Редактор':
      //   return styles.roleEditor;
      default:
        return '';
    }
  }, []);

  const handleCabinetsChange = useCallback(
    (userId: string, newCabinets: string[]) => {
      if (!workspaceId) return;

      const user = users.find((u) => u.id === userId);
      if (!user) return;

      if (!canEditCabinetAssignments({ actorRole, targetRole: user.role })) {
        showToast('Недостаточно прав', ToastType.Error);
        return;
      }

      const currentCabinets = user.cabinets || [];
      const currentNames = currentCabinets
        .map((c) => c.name)
        .sort()
        .join(',');
      const sortedNew = [...newCabinets].sort().join(',');

      if (currentNames === sortedNew) {
        return;
      }

      const cabinetSids = newCabinets
        .map((name) => cabinetMap.get(name))
        .filter((sid): sid is string => sid !== undefined);

      const userIdNum = parseInt(userId, 10);
      const workspaceIdNum = parseInt(workspaceId, 10);

      if (isNaN(userIdNum) || isNaN(workspaceIdNum)) {
        showToast('Ошибка: неверный ID пользователя или рабочего пространства', ToastType.Error);
        return;
      }

      updateAdminCabinets(workspaceIdNum, userIdNum, { cabinetIds: cabinetSids })
        .then(() => {
          const newCabinetsData = newCabinets
            .map((name) => allCabinetsData.find((c) => c.name === name))
            .filter((c): c is Cabinet => c !== undefined);

          setUsers((prevUsers) =>
            prevUsers.map((u) => (u.id === userId ? { ...u, cabinets: newCabinetsData } : u)),
          );
          showToast('Кабинеты успешно обновлены', ToastType.Access);
        })
        .catch((error: unknown) => {
          const message = error instanceof Error ? error.message : 'Не удалось обновить кабинеты';
          showToast(message, ToastType.Error);
          console.error(error);
        });
    },
    [workspaceId, users, cabinetMap, showToast, allCabinetsData],
  );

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

  const handleDelete = useCallback(
    (userId: string) => {
      const user = users.find((u) => u.id === userId);
      if (!user) return;

      if (!canDeleteWorkspaceMember({ actorRole, targetRole: user.role })) {
        showToast('Недостаточно прав', ToastType.Error);
        return;
      }

      setUserIdToDelete(userId);
      setIsDeleteModalOpen(true);
    },
    [users, actorRole, showToast],
  );

  const handleConfirmDeleteUser = useCallback(async () => {
    if (!workspaceId || !userIdToDelete) return;

    const workspaceIdNum = parseInt(workspaceId, 10);
    const memberIdNum = parseInt(userIdToDelete, 10);

    if (Number.isNaN(workspaceIdNum) || Number.isNaN(memberIdNum)) {
      showToast('Ошибка: неверный ID пользователя или рабочего пространства', ToastType.Error);
      return;
    }

    setIsDeleting(true);
    try {
      const res = await deleteWorkspaceMember<ResponseMessage>(workspaceIdNum, memberIdNum);
      showToast(res.message, ToastType.Access);
      setUsers((prev) => prev.filter((u) => u.id !== userIdToDelete));
      setIsDeleteModalOpen(false);
      setUserIdToDelete(null);
    } catch (e) {
      showToast(
        e instanceof Error ? e.message : 'Не удалось удалить пользователя',
        ToastType.Error,
      );
    } finally {
      setIsDeleting(false);
    }
  }, [workspaceId, userIdToDelete, showToast]);

  const handleTogglePopover = useCallback((key: string) => {
    setOpenPopovers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleClosePopover = useCallback((key: string) => {
    setOpenPopovers((prev) => ({ ...prev, [key]: false }));
  }, []);

  const handleSearchQueryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const renderRoleOption = (value: string) => {
    if (value === '__ALL_ROLES__') {
      return 'Все роли';
    }
    const role = value === Role.Owner || value === Role.Admin ? value : Role.Admin;
    return getRoleLabel(role);
  };

  const handleOpenAddUserModal = () => {
    if (!canInvite) {
      showToast('Недостаточно прав', ToastType.Error);
      return;
    }
    setOpenModalAddUser((prev) => !prev);
  };

  const columns: SimpleTableColumn<UserRow>[] = useMemo(
    () =>
      createTableColumns({
        openPopovers,
        handleTogglePopover,
        handleClosePopover,
        formatDisplayValue,
        getRoleClassName,
        getRoleLabel,
        handleCabinetsChange,
        handleSectionsChange,
        handleSKUChange,
        handleRoleChange,
        handleDelete,
        canDeleteRow,
        allCabinets,
        allSections,
        allSKU,
      }),
    [
      openPopovers,
      handleTogglePopover,
      handleClosePopover,
      formatDisplayValue,
      getRoleClassName,
      getRoleLabel,
      handleCabinetsChange,
      handleSectionsChange,
      handleSKUChange,
      handleRoleChange,
      handleDelete,
      canDeleteRow,
      allCabinets,
    ],
  );

  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const hasQuery = query.length > 0;
    const isAllRoles = roleFilter === '__ALL_ROLES__';
    const isAllCabinets = cabinetFilter === '__ALL_CABINETS__';

    return users.filter((u) => {
      if (!isAllRoles && u.role !== roleFilter) {
        return false;
      }

      if (!isAllCabinets) {
        const userCabinets = Array.isArray(u.cabinets) ? u.cabinets.map((c) => c.name) : [];
        if (
          !hasCabinetAccess({
            role: u.role,
            assignedCabinetIds: userCabinets,
            allCabinetIds: allCabinets,
            cabinetId: cabinetFilter,
          })
        ) {
          return false;
        }
      }

      if (!hasQuery) {
        return true;
      }

      const name = String(u.name ?? '').toLowerCase();
      const email = String(u.email ?? '').toLowerCase();
      return name.includes(query) || email.includes(query);
    });
  }, [users, searchQuery, roleFilter, cabinetFilter]);

  const sortedUsers = useMemo(
    () => sortTableData(filteredUsers, columns, sortKey, sortDirection),
    [filteredUsers, sortKey, sortDirection, columns],
  );

  return (
    <div className={styles.container}>
      <SettingsSectionSingleRow
        left={
          <>
            <Input
              placeholder="Поиск по имени/email"
              prefixIcon={<SearchIcon width={16} height={16} />}
              value={searchQuery}
              onChange={handleSearchQueryChange}
            />
            <Select
              value={roleFilter}
              onChange={setRoleFilter}
              options={roleOptions}
              renderOption={renderRoleOption}
              className="w-50!"
            />
            <Select
              value={cabinetFilter}
              onChange={setCabinetFilter}
              options={cabinetOptions}
              renderOption={(value) => (value === '__ALL_CABINETS__' ? 'Все кабинеты' : value)}
              className="w-50!"
              disabled={allCabinets.length === 0}
            />
            {/*TODO wait full version role model*/}
            {/*<Select*/}
            {/*  value="Все разделы"*/}
            {/*  onChange={() => {}}*/}
            {/*  options={['Все разделы']}*/}
            {/*/>*/}
            {/*<Select*/}
            {/*  value="Все SKU"*/}
            {/*  onChange={() => {}}*/}
            {/*  options={['Все SKU']}*/}
            {/*/>*/}
          </>
        }
        right={
          <Button
            size="md"
            disabled={!canInvite}
            leftIcon={<PlusIcon color="white" />}
            onClick={handleOpenAddUserModal}
          >
            Добавить пользователя
          </Button>
        }
      />
      <SimpleTable<UserRow>
        columns={columns}
        data={sortedUsers}
        sortKey={sortKey}
        sortDirection={sortDirection}
        onSort={handleSort}
      />
      <AddNewUserModal
        isOpen={openModalAddUser}
        onClose={setOpenModalAddUser}
        cabinets={allCabinetsData}
      />

      <ConfirmAddNewUserModal
        isOpen={openModalConfirmAddUser}
        onClose={setOpenModalConfirmAddUser}
      />
      <ConfirmDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          if (isDeleting) return;
          setIsDeleteModalOpen(false);
          setUserIdToDelete(null);
        }}
        onConfirm={handleConfirmDeleteUser}
        isLoading={isDeleting}
        title="Удалить пользователя?"
        description="Вы уверены, что хотите удалить пользователя из рабочей области? Это действие нельзя будет отменить."
      />
    </div>
  );
}

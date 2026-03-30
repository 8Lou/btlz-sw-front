'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useRouter, useParams, usePathname } from 'next/navigation';
import clsx from 'clsx';
import DownIcon from '@/icons/DownIcon';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { routes } from '@/routes/routes';
import LogoutIcon from '@/icons/LogoutIcon';
import CreateGroupButton from './CreateGroupButton';
import { leaveWorkspace } from '@/api/api';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import { useCurrentRole } from '@/utils/useCurrentRole';
import { Role } from '@/app/settings/types/types';
import { useAuth } from '@/contexts/AuthContext';
import Spinner from '@/shared/ui/spinner/Spinner';

const DROPDOWN_CLOSE_DELAY = 150;
const CLICK_OUTSIDE_DELAY = 100;

export interface CabinetGroup {
  id: string;
  name: string;
  isDisabled?: boolean;
}

export interface CabinetGroupSelectProps {
  groups?: CabinetGroup[];
  selectedGroupId?: string;
  onGroupSelect?: (groupId: string) => void;
  onCreateGroup?: () => void;
  onLeaveGroup?: () => void;
  className?: string;
}

const CabinetGroupSelect: React.FC<CabinetGroupSelectProps> = ({
  groups: externalGroups,
  selectedGroupId: externalSelectedWorkspaceId,
  onGroupSelect: externalOnGroupSelect,
  onCreateGroup,
  onLeaveGroup,
  className = '',
}) => {
  const router = useRouter();
  const params = useParams();
  const pathname = usePathname();
  const { allWorkspaces, workspace, refresh, loadAllWorkspaces } = useWorkspace();
  const { showToast } = useToast();
  const { isLoading: isAuthLoading, user, refreshUser } = useAuth();
  const currentRole = useCurrentRole();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const workspaceGroups = useMemo<CabinetGroup[]>(() => {
    const groups = allWorkspaces.map((ws) => ({
      id: String(ws.id),
      name: ws.name,
      isDisabled: false,
    }));

    return groups;
  }, [allWorkspaces]);

  const currentWorkspaceId = typeof params?.id === 'string' ? params.id : undefined;
  const [lastSelectedWorkspaceId, setLastSelectedWorkspaceId] = useState<string | null>(null);

  useEffect(() => {
    const newSelectedWorkspaceId = externalSelectedWorkspaceId || currentWorkspaceId || null;
    if (newSelectedWorkspaceId) {
      setLastSelectedWorkspaceId(newSelectedWorkspaceId);
    }
  }, [externalSelectedWorkspaceId, currentWorkspaceId]);

  const selectedWorkspaceId =
    externalSelectedWorkspaceId || currentWorkspaceId || lastSelectedWorkspaceId || null;

  const internalGroups = useMemo<CabinetGroup[]>(() => {
    const groups = [...workspaceGroups];

    if (workspace) {
      const workspaceInGroups = groups.find((g) => g.id === String(workspace.id));
      if (!workspaceInGroups) {
        groups.push({ id: String(workspace.id), name: workspace.name, isDisabled: false });
      }
    }

    return groups;
  }, [workspace, workspaceGroups, user?.workspaceIds, selectedWorkspaceId]);

  const groups = externalGroups || internalGroups;
  const selectedGroup = groups.find((group) => group.id === selectedWorkspaceId);

  const loadedWorkspaceIds = useMemo(() => allWorkspaces.map((ws) => ws.id), [allWorkspaces]);
  const missingWorkspaceIds = useMemo(() => {
    if (!user?.workspaceIds || user.workspaceIds.length === 0) return [];
    return user.workspaceIds.filter((id) => !loadedWorkspaceIds.includes(id));
  }, [user?.workspaceIds, loadedWorkspaceIds]);

  useEffect(() => {
    if (
      !externalGroups &&
      selectedWorkspaceId &&
      !selectedGroup &&
      user?.workspaceIds &&
      user.workspaceIds.length > 0 &&
      allWorkspaces.length === 0
    ) {
      loadAllWorkspaces(user);
    } else if (
      !externalGroups &&
      selectedWorkspaceId &&
      !selectedGroup &&
      missingWorkspaceIds.length > 0
    ) {
      if (user) {
        loadAllWorkspaces(user);
      }
    }
  }, [
    selectedWorkspaceId,
    selectedGroup,
    user,
    user?.workspaceIds,
    allWorkspaces.length,
    externalGroups,
    loadAllWorkspaces,
    missingWorkspaceIds.length,
    loadedWorkspaceIds,
  ]);

  useEffect(() => {
    if (!externalGroups && user?.workspaceIds && allWorkspaces.length > 0) {
      const allWorkspacesCount = allWorkspaces.length;
      const userWorkspaceIdsCount = user.workspaceIds.length;

      if (allWorkspacesCount !== userWorkspaceIdsCount) {
        refreshUser().catch((error) => {
          console.error('[CabinetGroupSelect] Error refreshing user:', error);
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allWorkspaces.length, user?.workspaceIds?.length, externalGroups]);

  const selectedWorkspaceIdNumber = selectedWorkspaceId ? Number(selectedWorkspaceId) : null;
  const allWorkspacesLoaded =
    user?.workspaceIds && allWorkspaces.length === user.workspaceIds.length;
  const isWaitingForWorkspace =
    !externalGroups &&
    selectedWorkspaceId &&
    !selectedGroup &&
    user?.workspaceIds &&
    user.workspaceIds.length > 0 &&
    selectedWorkspaceIdNumber !== null &&
    user.workspaceIds.includes(selectedWorkspaceIdNumber) &&
    !allWorkspacesLoaded;

  const isLoading = externalGroups
    ? false
    : isAuthLoading ||
      (user?.workspaceIds && user.workspaceIds.length > 0 && allWorkspaces.length === 0) ||
      isWaitingForWorkspace;

  const handleGroupSelect = (groupId: string) => {
    if (externalOnGroupSelect) {
      externalOnGroupSelect(groupId);
    } else {
      try {
        const currentId = typeof params?.id === 'string' ? params.id : null;
        const targetRoute =
          currentId && pathname
            ? pathname.replace(`/${currentId}`, `/${groupId}`)
            : routes.RNP(groupId);
        router.push(targetRoute);

        // TODO: Перезагружаем страницу, т.к. иначе у нас возникает гонка
        // с выбранным workspaceId, из-за чего на странице грузиться информация по предудыщему workspaceId.
        location.reload();
      } catch (error) {
        console.error('Failed to navigate to settings:', error);
      }
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;

      const clickedButton = target.closest('button');
      if (clickedButton && dropdownRef.current?.contains(clickedButton)) {
        return;
      }

      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    };

    const timeoutId = setTimeout(() => {
      document.addEventListener('click', handleClickOutside, true);
    }, CLICK_OUTSIDE_DELAY);

    return () => {
      clearTimeout(timeoutId);
      document.removeEventListener('click', handleClickOutside, true);
    };
  }, [isOpen]);

  const closeDropdown = () => {
    setIsOpen(false);
  };

  const handleGroupClick = (groupId: string) => {
    handleGroupSelect(groupId);
    setLastSelectedWorkspaceId(groupId);
    closeDropdown();
  };

  const handleCreateGroup = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (onCreateGroup) {
      onCreateGroup();
    }

    setTimeout(() => {
      closeDropdown();
    }, DROPDOWN_CLOSE_DELAY);
  };

  const handleLeaveGroup = async () => {
    if (currentRole === Role.Owner) {
      showToast('Владелец не может покинуть рабочее пространство', ToastType.Error);
      closeDropdown();
      return;
    }

    if (!selectedWorkspaceId) {
      showToast('Ошибка: не найден workspaceId', ToastType.Error);
      closeDropdown();
      return;
    }

    if (onLeaveGroup) {
      onLeaveGroup();
    }

    try {
      await leaveWorkspace(selectedWorkspaceId);
      showToast('Вы успешно покинули рабочее пространство', ToastType.Access);
      refresh();
      router.push(routes.LOGIN);
    } catch (error) {
      const errorMsg =
        error instanceof Error ? error.message : 'Ошибка при выходе из рабочего пространства';
      showToast(errorMsg, ToastType.Error);
    } finally {
      closeDropdown();
    }
  };

  return (
    <div className={clsx('relative', className)}>
      {isLoading ? (
        <div className="rounded-md border border-[#dbdfe9] px-2.5 py-2 flex justify-center items-center relative w-[198px] h-8 bg-[#f9f9f9]">
          <Spinner size="16" />
        </div>
      ) : selectedGroup?.name ? (
        <button
          ref={triggerRef}
          type="button"
          className="rounded-md border border-[#dbdfe9] px-2.5 py-2 flex justify-between items-center relative w-[198px] h-8 bg-[#f9f9f9] cursor-pointer outline-none focus:outline-none focus-visible:outline-none"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Выбор группы кабинетов"
        >
          <span className="flex-1 text-left text-sm text-black truncate">
            {selectedGroup?.name}
          </span>
          <DownIcon
            className={clsx(
              'w-4 h-4 ml-2 transition-transform duration-200 ease-in-out flex-shrink-0',
              isOpen && 'rotate-180',
            )}
          />
        </button>
      ) : (
        <CreateGroupButton onClick={handleCreateGroup} />
      )}

      {isOpen && (
        <div
          ref={dropdownRef}
          className="overflow-hidden rounded-lg border border-[#dbdfe9] flex flex-col gap-0 items-center absolute w-[217px] bg-white top-full mt-1 z-50 right-0"
          onMouseDown={(e) => {
            e.stopPropagation();
          }}
        >
          <>
            <div className="px-4 py-3 flex flex-col gap-1 items-start self-stretch relative w-full">
              {groups.map((group) => {
                const isActive = group.id === selectedWorkspaceId;
                const isDisabled = group.isDisabled;

                return (
                  <div
                    key={group.id}
                    className={clsx(
                      'rounded-lg px-4 py-3 flex gap-4 items-center self-stretch relative w-full h-10 cursor-pointer transition-colors',
                      isDisabled ? 'bg-[#ececf0]/[54%]' : 'hover:bg-[#ECECF08A]',
                    )}
                    onClick={() => !isDisabled && handleGroupClick(group.id)}
                  >
                    <div className="flex gap-4 items-center flex-1 relative w-full min-w-0">
                      <small
                        className={clsx(
                          'text-sm leading-[17px] truncate flex-1 min-w-0',
                          isActive ? 'text-[var(--color-primary-600)]' : 'text-black',
                        )}
                      >
                        <span
                          className={clsx(
                            'text-sm font-normal',
                            isActive ? 'text-[var(--color-primary-600)]' : 'text-black',
                          )}
                        >
                          {group.name}
                        </span>
                      </small>
                      {isDisabled && (
                        <div className="overflow-hidden relative w-6 h-6 bg-transparent" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-x-0 border-t border-b-0 border-[#f1f1f4] px-3 py-[18px] flex flex-col gap-3 justify-center items-center self-stretch relative w-full">
              <CreateGroupButton onClick={handleCreateGroup} />

              <button
                className="cursor-pointer overflow-hidden rounded-md border border-[#dbdfe9] px-3 py-[11px] flex gap-[5px] justify-center items-center relative w-[193px] h-8 bg-white hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleLeaveGroup}
              >
                <LogoutIcon />
                <small className="text-sm leading-4 text-[#252f4a]">
                  <span className="text-[#252f4a] text-sm font-medium">Покинуть группу</span>
                </small>
              </button>
            </div>
          </>
        </div>
      )}
    </div>
  );
};

export default CabinetGroupSelect;

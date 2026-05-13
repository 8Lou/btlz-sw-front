'use client';

import Link from 'next/link';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { routes } from '@/routes/routes';
import { useAuth } from '@/contexts/AuthContext';
import { useEffect, useRef, useState } from 'react';
import Button from '@/shared/ui/button/Button';
import { logout } from '@/api/api';
import { clearChecklistSections } from '@/app/checklist/[id]/model/checklistSectionsStore';
import { ResponseMessage } from '@/shared/types/types';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { motion } from 'framer-motion';
import SupportIcon from '@/icons/SupportIcon';
// import TariffIcon from '@/icons/TariffIcon';
import MyTokensIcon from '@/icons/MyTokensIcon';
import MyProfileIcon from '@/icons/MyProfileIcon';
import { ToastType } from '@/contexts/ToastContext/types';
import GearSixIcon from '@/icons/GearSixIcon';
import styles from './Header.module.scss';
import UsersIcon from '@/icons/UsersIcon';
import Avatar from '@/shared/ui/avatar/Avatar';
import { getRoleLabel } from '@/utils/getRoleLabel';
import clsx from 'clsx';
import { useCurrentRole } from '@/utils/useCurrentRole';
import { Role } from '@/app/settings/types/types';
import { getRoute } from '@/shared/utils/getRoute';
import CabinetGroupSelect from '@/components/Header/CabinetGroupSelect';
import CreateGroupModal from '@/components/Header/CabinetGroupSelect/CreateGroupModal';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import ToggleTheme from './ToggleTheme';
import { isDevEnvironment } from '@/shared/consts/environment';

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const { isAuth, setLogout, user, refreshUser, updateUser } = useAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { showToast } = useToast();
  const currentRole = useCurrentRole();
  const roleStyle = currentRole
    ? currentRole === Role.Owner
      ? styles.ownerBadge
      : styles.adminBadge
    : '';
  const { workspace, loadAllWorkspaces } = useWorkspace();
  const urlWorkspaceId = typeof params?.id === 'string' ? params.id : undefined;
  const userWorkspaceId = user?.workspaceIds?.[0];
  const effectiveWorkspaceId = urlWorkspaceId ?? workspace?.id ?? userWorkspaceId ?? null;
  const settingsRoute = getRoute(routes.SETTINGS, effectiveWorkspaceId);
  const [isCreateGroupModalOpen, setIsCreateGroupModalOpen] = useState(false);

  const handleLogout = () => {
    logout<ResponseMessage>()
      .then((response) => {
        clearChecklistSections();
        setLogout();
        showToast(response?.message, ToastType.Access);
        router.push(routes.LOGIN);
      })
      .catch((error) => console.error(error));
    setIsDropdownOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setIsDropdownOpen(false);
  }, [pathname]);

  const handleCreateGroupSuccess = async (newWorkspaceId?: number | null) => {
    if (newWorkspaceId && user) {
      const hasWorkspace = Array.isArray(user.workspaceIds)
        ? user.workspaceIds.includes(newWorkspaceId)
        : false;

      if (!hasWorkspace) {
        const patchedUser = {
          ...user,
          hasCabinets: true,
          workspaceIds: [...(user.workspaceIds || []), newWorkspaceId],
        };

        updateUser(patchedUser);
        await loadAllWorkspaces(patchedUser);
      }
    }

    const updatedUser = await refreshUser();

    await loadAllWorkspaces(updatedUser || undefined);
    setIsCreateGroupModalOpen(false);
  };

  const tokensRoute = effectiveWorkspaceId
    ? routes.SETTINGS_TAB(String(effectiveWorkspaceId), 'tokens')
    : routes.SETTINGS_BASE;
  const rolesRoute = effectiveWorkspaceId
    ? routes.SETTINGS_TAB(String(effectiveWorkspaceId), 'roles')
    : routes.SETTINGS_BASE;

  const dropdownTabs = [
    { name: 'Мои токены', href: tokensRoute, icon: MyTokensIcon, dateEnd: '' },
    { name: 'Мой профиль', href: settingsRoute, icon: MyProfileIcon },
    { name: 'Пользователи и роли', href: rolesRoute, icon: UsersIcon },
  ];

  return (
    <>
      <motion.header
        className={styles.header}
        data-app-header
        initial={false}
        transition={{ type: 'spring', stiffness: 200, damping: 30 }}
      >
        <div className={styles.container}>
          <CabinetGroupSelect onCreateGroup={() => setIsCreateGroupModalOpen(true)} />
          <SupportIcon className={styles.supportIcon} />
          <Link href={settingsRoute}>
            <GearSixIcon />
          </Link>
          {isDevEnvironment && <ToggleTheme />}
          <div className={styles.authContainer}>
            {isAuth && (
              <>
                <div className={styles.dropdownContainer} ref={dropdownRef}>
                  <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className={styles.avatarButton}
                  >
                    <Avatar name={user?.name || 'User'} size={38} variant="headerAvatar" />
                  </button>
                  {isDropdownOpen && (
                    <div className={styles.dropdown}>
                      <div className={styles.userInfo}>
                        <Avatar name={user?.name || 'User'} size={48} variant="headerLargeAvatar" />
                        <div className={styles.userDetails}>
                          {currentRole && (
                            <div className={clsx(roleStyle)}>{getRoleLabel(currentRole)}</div>
                          )}
                          <p className={styles.userName}>{user?.name}</p>
                          <p className={styles.userEmail}>{user?.email}</p>
                        </div>
                      </div>
                      {/*TODO wait adding tariffs*/}
                      {/*<div className={styles.tariffSection}>*/}
                      {/*  <TariffIcon />*/}
                      {/*  <div className={styles.tariffInfo}>*/}
                      {/*<div className={styles.tariffName}>*/}
                      {/*  <div>Тариф</div>*/}
                      {/*  <div>Профессиональный</div>*/}
                      {/*</div>*/}
                      {/*<div className={styles.tariffDate}>*/}
                      {/*  до 20.09.2025*/}
                      {/*  <span className={styles.tariffDateWarning}>(5 дней)</span>*/}
                      {/*</div>*/}
                      {/*  </div>*/}
                      {/*</div>*/}

                      <div className={styles.dropdownTabs}>
                        {dropdownTabs.map((tab) => (
                          <Link
                            key={tab.name}
                            href={tab.href}
                            className={styles.dropdownTab}
                            onClick={() => setIsDropdownOpen(false)}
                          >
                            {tab.icon && <tab.icon />}
                            <div className={styles.dropdownTabContent}>
                              <div className={styles.dropdownTabName}>
                                <div>{tab.name}</div>
                              </div>
                              {tab.dateEnd && (
                                <div className={styles.dropdownTabDate}>до {tab.dateEnd}</div>
                              )}
                            </div>
                          </Link>
                        ))}
                      </div>

                      <div className={styles.logoutSection}>
                        <Button onClick={handleLogout} variant="outline" size="md" fullWidth>
                          Выйти
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </motion.header>

      <CreateGroupModal
        isOpen={isCreateGroupModalOpen}
        onClose={() => setIsCreateGroupModalOpen(false)}
        onSuccess={handleCreateGroupSuccess}
      />
    </>
  );
}

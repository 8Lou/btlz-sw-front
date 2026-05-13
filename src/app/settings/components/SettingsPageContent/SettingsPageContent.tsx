'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import Spinner from '@/shared/ui/spinner/Spinner';
import { routes, type SettingsTabParam } from '@/routes/routes';
import { useAuthRedirect } from '@/hooks/useAuthRedirect';
import { ToastType } from '@/contexts/ToastContext/types';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { useAuth } from '@/contexts/AuthContext';
import { useWorkspaceNavigation } from '@/hooks/useWorkspaceNavigation';
import styles from '@/app/settings/[id]/SettingsPage.module.scss';
import PersonalData from '@/app/settings/components/PersonalData/PersonalData';
import TokensAndCabinets from '@/app/settings/components/TokensAndCabinets/TokensAndCabinets';
import TariffsData from '@/app/settings/components/TariffsData/TariffsData';
import UsersAndRoles from '@/app/settings/components/UsersAndRoles/UsersAndRoles';
import TaxRate from '@/app/settings/components/TaxRate/TaxRate';
import { isDevEnvironment } from '@/shared/consts/environment';
import { SettingsTab, UserRow, Cabinet, Role } from '@/app/settings/types/types';
import { getUsers } from '@/api/api';

interface SettingsPageContentProps {
  workspaceId?: string;
}

// TODO wait adding tariffs
const allTabs: {
  key: SettingsTab;
  label: string;
  hasSaveButtons: boolean;
  requiresWorkspace: boolean;
  devOnly?: boolean;
}[] = [
  { key: SettingsTab.Profile, label: 'Профиль', hasSaveButtons: true, requiresWorkspace: false },
  {
    key: SettingsTab.Tokens,
    label: 'Токены и кабинеты',
    hasSaveButtons: true,
    requiresWorkspace: true,
  },
  {
    key: SettingsTab.Tariff,
    label: 'Тариф',
    hasSaveButtons: false,
    requiresWorkspace: false,
    devOnly: true,
  },
  {
    key: SettingsTab.TaxRate,
    label: 'Налоговая ставка',
    hasSaveButtons: false,
    requiresWorkspace: true,
  },
  {
    key: SettingsTab.Roles,
    label: 'Пользователи и роли',
    hasSaveButtons: true,
    requiresWorkspace: true,
  },
];

const getTabFromString = (tabString?: string | null): SettingsTab => {
  if (tabString === 'tokens') return SettingsTab.Tokens;

  if (tabString === 'roles') return SettingsTab.Roles;
  if (tabString === 'tarrif') return isDevEnvironment ? SettingsTab.Tariff : SettingsTab.Profile;
  if (tabString === 'tax-rate') return SettingsTab.TaxRate;

  return SettingsTab.Profile;
};

const getTabString = (tab: SettingsTab): SettingsTabParam => {
  if (tab === SettingsTab.Tokens) return 'tokens';

  if (tab === SettingsTab.Roles) return 'roles';

  if (tab === SettingsTab.Tariff) return 'tarrif';

  if (tab === SettingsTab.TaxRate) return 'tax-rate';

  return 'profile';
};

export default function SettingsPageContent({ workspaceId }: SettingsPageContentProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams?.get('tab');
  const { isLoading } = useAuthRedirect();
  const { showToast } = useToast();
  const { user } = useAuth();
  const { navigateToWorkspaceRoute } = useWorkspaceNavigation();
  const { loading: workspaceLoading, error: workspaceError } = useWorkspace();
  const [justUpdated, setJustUpdated] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [activeTab, setActiveTab] = useState<SettingsTab>(getTabFromString(tabParam));
  const hasHandledError = useRef(false);
  const [users, setUsers] = useState<UserRow[]>([]);
  const hasFetchedUsers = useRef(false);

  const hasWorkspace = Boolean(workspaceId);

  useEffect(() => {
    setActiveTab(getTabFromString(tabParam));
  }, [tabParam]);

  const fetchUsers = useCallback(() => {
    if (!workspaceId) return;

    type ApiUser = {
      id: number | string;
      name: string;
      email: string;
      role: Role;
      cabinets?: Cabinet[];
    };
    type GetUsersResponse = { data: ApiUser[]; message: string; success?: boolean };

    getUsers<GetUsersResponse>(String(workspaceId))
      .then((res) => {
        const normalizedUsers: UserRow[] = (res.data || []).map((user) => ({
          id: String(user.id),
          name: user.name,
          email: user.email,
          role: user.role,
          cabinets: user.cabinets || [],
        }));

        showToast(res.message, ToastType.Access);
        setUsers(normalizedUsers);
      })
      .catch((error: unknown) => {
        const message =
          error instanceof Error ? error.message : 'Не удалось загрузить пользователей';

        showToast(message, ToastType.Error);
        console.error(error);
      });
  }, [workspaceId, showToast]);

  useEffect(() => {
    if (!hasWorkspace) return;

    if (hasFetchedUsers.current) return;

    hasFetchedUsers.current = true;

    fetchUsers();
  }, [hasWorkspace, fetchUsers]);

  useEffect(() => {
    if (justUpdated) {
      const url = new URL(window.location.href);

      url.searchParams.delete('justUpdated');
      window.history.replaceState({}, '', url.pathname);
      setJustUpdated(false);
    }
  }, [justUpdated]);

  useEffect(() => {
    if (hasWorkspace && workspaceError && !workspaceLoading && !hasHandledError.current) {
      hasHandledError.current = true;
      setNotFound(true);
      showToast('Рабочая область не найдена', ToastType.Error);
      router.push(routes.LOGIN);
    }
  }, [hasWorkspace, workspaceError, workspaceLoading, router, showToast]);

  const handleTabClick = (tab: SettingsTab, requiresWorkspace: boolean) => {
    if (requiresWorkspace && !hasWorkspace) {
      const userWorkspaceId = String(user?.workspaceIds?.[0]);

      if (userWorkspaceId && userWorkspaceId !== 'undefined') {
        const tabRoute = routes.SETTINGS_TAB(userWorkspaceId, getTabString(tab));

        navigateToWorkspaceRoute(tabRoute, true);
      } else {
        navigateToWorkspaceRoute('', true);
      }

      return;
    }

    if (workspaceId) {
      const tabRoute = routes.SETTINGS_TAB(workspaceId, getTabString(tab));

      router.push(tabRoute);
    } else {
      router.push(routes.SETTINGS_BASE);
    }
  };

  if (isLoading || (hasWorkspace && (workspaceLoading || notFound))) {
    return (
      <div className={styles.loadingContainer}>
        <Spinner />
      </div>
    );
  }

  return (
    <>
      <h1 className={styles.title}>Профиль</h1>
      <div className={styles.container}>
        <div className={styles.tabsHeader}>
          {allTabs
            .filter((t) => !t.devOnly || isDevEnvironment)
            .map((t) => (
              <div
                key={t.key}
                className={`${styles.tab} ${activeTab === t.key ? styles.tabActive : ''}`}
                onClick={() => handleTabClick(t.key, t.requiresWorkspace)}
                role="tab"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && handleTabClick(t.key, t.requiresWorkspace)}
              >
                {t.label}
              </div>
            ))}
        </div>
        <div className={styles.tabBody}>
          {activeTab === SettingsTab.Profile && (
            <div className={styles.tabPanel}>
              <PersonalData users={users} setUsers={setUsers} />
            </div>
          )}
          {activeTab === SettingsTab.Tokens && hasWorkspace && workspaceId && (
            <div className={styles.tabPanel}>
              <TokensAndCabinets
                workspaceId={workspaceId}
                users={users}
                onTokensUpdated={fetchUsers}
              />
            </div>
          )}
          {isDevEnvironment && activeTab === SettingsTab.Tariff && (
            <div className={styles.tabPanel}>
              <TariffsData />
            </div>
          )}
          {activeTab === SettingsTab.Roles && hasWorkspace && workspaceId && (
            <div className={styles.tabPanel}>
              <UsersAndRoles users={users} setUsers={setUsers} workspaceId={workspaceId} />
            </div>
          )}
          {activeTab === SettingsTab.TaxRate && hasWorkspace && workspaceId && (
            <div className={styles.tabPanel}>
              <TaxRate workspaceId={workspaceId} />
            </div>
          )}
        </div>
      </div>
    </>
  );
}

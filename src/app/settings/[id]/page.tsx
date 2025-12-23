'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import Spinner from '@/shared/ui/spinner/Spinner';
import { routes } from '@/routes/routes';
import { useAuthRedirect } from '@/hooks/useAuthRedirect';
import { ToastType } from '@/contexts/ToastContext/types';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import styles from './SettingsPage.module.scss';
import PersonalData from '@/app/settings/components/PersonalData/PersonalData';
import TokensAndCabinets from '@/app/settings/components/TokensAndCabinets/TokensAndCabinets';
import TariffsData from '@/app/settings/components/TariffsData/TariffsData';
import UsersAndRoles from '@/app/settings/components/UsersAndRoles/UsersAndRoles';
import { SettingsTab, UserRow } from '@/app/settings/types/types';
import { getUsers } from '@/api/api';

const tabs: {
  key: SettingsTab;
  label: string;
  hasSaveButtons: boolean;
}[] = [
  { key: SettingsTab.Profile, label: 'Профиль', hasSaveButtons: true },
  { key: SettingsTab.Tokens, label: 'Токены и кабинеты', hasSaveButtons: true },
  { key: SettingsTab.Tariff, label: 'Тариф', hasSaveButtons: false },
  { key: SettingsTab.Roles, label: 'Пользователи и роли', hasSaveButtons: true },
];

export default function SettingsPage() {
  const params = useParams();
  const router = useRouter();
  const { isLoading } = useAuthRedirect();
  const { showToast } = useToast();
  const { loading: workspaceLoading, error: workspaceError } = useWorkspace();
  const id = params?.id;
  const [justUpdated, setJustUpdated] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [activeTab, setActiveTab] = useState<SettingsTab>(SettingsTab.Profile);
  const hasHandledError = useRef(false);
  const [users, setUsers] = useState<UserRow[]>([]);
  const hasFetchedUsers = useRef(false);

  useEffect(() => {
    if (!id) return;
    if (hasFetchedUsers.current) return;
    hasFetchedUsers.current = true;

    type ApiCabinet = string | { name?: string; sid?: string };
    type ApiUser = Omit<UserRow, 'cabinets'> & { cabinets?: ApiCabinet[] };
    type GetUsersResponse = { data: ApiUser[]; message: string; success?: boolean };

    getUsers<GetUsersResponse>(String(id))
      .then((res) => {
        const normalizedUsers: UserRow[] = (res.data || []).map((user) => {
          const cabinetsSource = user.cabinets ?? [];
          const cabinets = Array.isArray(cabinetsSource)
            ? cabinetsSource.map((c) => {
                if (typeof c === 'string') return c;
                return c.name ?? c.sid ?? String(c);
              })
            : [];

          return {
            ...user,
            cabinets,
          } as UserRow;
        });

        showToast(res.message, ToastType.Access);
        setUsers(normalizedUsers);
      })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : 'Не удалось загрузить пользователей';
        showToast(message, ToastType.Error);
        console.error(error);
      });
  }, [id, showToast]);

  useEffect(() => {
    if (justUpdated) {
      const url = new URL(window.location.href);
      url.searchParams.delete('justUpdated');
      window.history.replaceState({}, '', url.pathname);
      setJustUpdated(false);
    }
  }, [justUpdated]);

  useEffect(() => {
    if (workspaceError && !workspaceLoading && !hasHandledError.current) {
      hasHandledError.current = true;
      setNotFound(true);
      showToast('Рабочая область не найдена', ToastType.Error);
      router.push(routes.LOGIN);
    }
  }, [workspaceError, workspaceLoading, router, showToast]);

  if (isLoading || workspaceLoading || notFound) {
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
          {tabs.map((t) => (
            <div
              key={t.key}
              className={`${styles.tab} ${activeTab === t.key ? styles.tabActive : ''}`}
              onClick={() => setActiveTab(t.key)}
              role="tab"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab(t.key)}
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
          {activeTab === SettingsTab.Tokens && id && (
            <div className={styles.tabPanel}>
              <TokensAndCabinets workspaceId={String(id)} />
            </div>
          )}
          {activeTab === SettingsTab.Tariff && id && (
            <div className={styles.tabPanel}>
              <TariffsData />
            </div>
          )}
          {activeTab === SettingsTab.Roles && id && (
            <div className={styles.tabPanel}>
              <UsersAndRoles users={users} setUsers={setUsers} workspaceId={String(id)} />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
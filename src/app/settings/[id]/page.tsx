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
import TaxData from '@/app/settings/components/TaxData/TaxData';
import TokensAndCabinets from '@/app/settings/components/TokensAndCabinets/TokensAndCabinets';
import TariffsData from '@/app/settings/components/TariffsData/TariffsData';
import UsersAndRoles from '@/app/settings/components/UsersAndRoles/UsersAndRoles';

export default function SettingsPage() {
  const params = useParams();
  const router = useRouter();
  const { isLoading } = useAuthRedirect();
  const { showToast } = useToast();
  const { loading: workspaceLoading, error: workspaceError } = useWorkspace();
  const id = params?.id;
  const [justUpdated, setJustUpdated] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'tokens' | 'tariff' | 'roles'>('profile');
  const hasHandledError = useRef(false);

  const tabs: {
    key: 'profile' | 'tokens' | 'tariff' | 'roles';
    label: string;
    hasSaveButtons: boolean;
  }[] = [
    { key: 'profile', label: 'Профиль', hasSaveButtons: true },
    { key: 'tokens', label: 'Токены и кабинеты', hasSaveButtons: true },
    { key: 'tariff', label: 'Тариф', hasSaveButtons: false },
    { key: 'roles', label: 'Пользователи и роли', hasSaveButtons: true },
  ];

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
          {activeTab === 'profile' && (
            <div className={styles.tabPane}>
              <PersonalData />
              <TaxData />
            </div>
          )}
          {activeTab === 'tokens' && id && (
            <div className={styles.tabPane}>
              <TokensAndCabinets workspaceId={String(id)} />
            </div>
          )}
          {activeTab === 'tariff' && id && (
            <div className={styles.tabPane}>
              <TariffsData />
            </div>
          )}
          {activeTab === 'roles' && id && (
            <div className={styles.tabPane}>
              <UsersAndRoles/>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
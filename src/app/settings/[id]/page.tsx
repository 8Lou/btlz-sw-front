'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getWorkspaceByID } from '@/api/api';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import Spinner from '@/shared/ui/spinner/Spinner';
import { routes } from '@/routes/routes';
import { useAuthRedirect } from '@/hooks/useAuthRedirect';
import { ToastType } from '@/contexts/ToastContext/types';
import styles from './SettingsPage.module.scss';
import PersonalData from '@/app/settings/components/PersonalData/PersonalData';
import TaxData from '@/app/settings/components/TaxData/TaxData';
import TokensAndCabinets from '@/app/settings/components/TokensAndCabinets/TokensAndCabinets';
import Button from '@/shared/ui/button/Button';
import TariffsData from '@/app/settings/components/TariffsData/TariffsData';
import UsersAndRoles from '@/app/settings/components/UsersAndRoles/UsersAndRoles';

interface ApiError {
  message: string;
}

interface Workspace {
  id: number;
}

interface WorkspaceResponse {
  success: boolean;
  message: string;
  data: Workspace;
}

export default function SettingsPage() {
  const params = useParams();
  const router = useRouter();
  const { isLoading } = useAuthRedirect();
  const { showToast } = useToast();
  const [, setWorkspaceId] = useState<number | null>(null);
  const id = params?.id;
  const [isSaving, setIsSaving] = useState(false);
  const [justUpdated, setJustUpdated] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'tokens' | 'tariff' | 'roles'>('profile');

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
    if (isSaving) return;
    let retryTimeout: NodeJS.Timeout | null = null;

    const fetchWorkspaceData = async () => {
      if (!id) return;
      try {
        const workspace = await getWorkspaceByID<WorkspaceResponse>(id);
        setWorkspaceId(workspace.data.id);
        setJustUpdated(false);

        if (justUpdated) {
          const url = new URL(window.location.href);
          url.searchParams.delete('justUpdated');
          window.history.replaceState({}, '', url.pathname);
        }
      } catch (error) {
        const apiError = error as ApiError;
        if (justUpdated) {
          retryTimeout = setTimeout(fetchWorkspaceData, 1000);
          showToast(apiError.message, ToastType.Error);
          return;
        } else {
          setNotFound(true);
          showToast('Рабочая область не найдена', ToastType.Error);
          router.push(routes.HOME);
        }
      }
    };

    fetchWorkspaceData();

    return () => {
      if (retryTimeout) clearTimeout(retryTimeout);
    };
  }, [id, justUpdated, isSaving, router, showToast]);

  if (isLoading || notFound) {
    return (
      <div className={styles.loadingContainer}>
        <Spinner />
      </div>
    );
  }

  const currentTab = tabs.find(t => t.key === activeTab);
  const showButtons = currentTab?.hasSaveButtons;

  const handleCancel = () => {
    router.push(routes.HOME);
  };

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

        {showButtons && (
          <div className={styles.buttonsWrapper}>
            <div className={styles.buttonsCotainer}>
              <Button
                variant="primary"
                disabled={isSaving}
                onClick={() => {
                  setIsSaving(true);
                  setTimeout(() => setIsSaving(false), 2000); // пример
                }}
              >
                {isSaving ? <Spinner/> : 'Сохранить'}
              </Button>
              <Button variant="outline" onClick={handleCancel}>
                Отмена
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
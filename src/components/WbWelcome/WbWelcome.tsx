'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Button from '@/shared/ui/button/Button';
import { initializeWbCabinetToken } from '@/api/api';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthRedirect } from '@/hooks/useAuthRedirect';
import Spinner from '@/shared/ui/spinner/Spinner';
import Radio from '@/shared/ui/radio/Radio';
import Modal from '@/shared/ui/modal/Modal';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import Logo10X from '@/icons/Logo10X';
import { ToastType } from '@/contexts/ToastContext/types';
import ChevronDownIcon from '@/icons/ChevronDownIcon';
import styles from './WbWelcome.module.scss';
import ToastAnchor from '@/hooks/ToastAnchor';
import { Textarea } from '@/shared/ui/textarea/Textarea';
import { LinkButton } from '@/shared/ui/link-button';
import { InstructionButton } from '@/shared/ui/instruction-button/InstructionButton';
import { useRouter } from 'next/navigation';
import { getRoute } from '@/shared/utils/getRoute';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { routes } from '@/routes/routes';

export default function WbWelcome() {
  const { isAuth, isLoading } = useAuthRedirect();
  const { user, refreshUser, updateUser } = useAuth();
  const { loadAllWorkspaces, allWorkspaces } = useWorkspace();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState('');
  const [selected, setSelected] = useState('option1');
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [showInstruction, setShowInstruction] = useState(false);
  const [error, setError] = useState(false);
  const [initializedWorkspaceId, setInitializedWorkspaceId] = useState<number | null>(null);
  const { showToast } = useToast();
  const workspaceId = user?.workspaceIds?.[0];
  const settingsRoute = getRoute(routes.RNP, workspaceId);

  const startProcess = async () => {
    setShowInstruction(false);

    if (!token) {
      showToast('Введите токен', ToastType.Error);
      setError(true);

      return;
    }

    setLoading(true);

    try {
      const response = await initializeWbCabinetToken<{
        wbCabinet: {
          workspaceId: number;
        };
      }>(token, { marketplace: 'Wildberries' });

      const newWorkspaceId = response?.wbCabinet?.workspaceId;

      if (newWorkspaceId) {
        setInitializedWorkspaceId(newWorkspaceId);

        if (user) {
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
      }

      const updatedUser = await refreshUser();

      await loadAllWorkspaces(updatedUser || undefined);

      showToast('Токен успешно добавлен!', ToastType.Access);
      setIsSuccessModalOpen(true);
    } catch (e: unknown) {
      if (e instanceof Error) {
        showToast(e.message, ToastType.Error);
        setError(true);
      } else {
        showToast('Не удалось добавить токен', ToastType.Error);
        setError(true);
      }
    } finally {
      setLoading(false);
    }
  };

  // const handleOpenVideo = () => {
  //   setIsSuccessModalOpen(false);
  //   setIsVideoModalOpen(true);
  // };

  const handleSkipToSettings = async () => {
    setIsSuccessModalOpen(false);
    setIsVideoModalOpen(false);
    const targetWorkspaceId = initializedWorkspaceId ?? workspaceId;

    if (initializedWorkspaceId && allWorkspaces.length === 0) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    const targetRoute = getRoute(routes.RNP, targetWorkspaceId);

    router.push(targetRoute);
  };

  const handleToggleInstruction = () => {
    setShowInstruction(!showInstruction);
  };

  if (isLoading) {
    return (
      <div className={styles.loadingContainer}>
        <Spinner />
      </div>
    );
  }

  if (!isAuth) return null;

  return (
    <div className={styles.container}>
      <div className={styles.leftPanel}>
        <Image
          src="/images/backgrounds/login_background.png"
          alt="Welcome Background"
          className={styles.backgroundImage}
          width={1920}
          height={1080}
          priority
        />
        <div className={styles.logoContainer}>
          <Logo10X width={96} height={39} />
          <span className="text-logo">Автоматизированная система аналитики</span>
        </div>
      </div>

      <div className={styles.rightPanel}>
        <div className={styles.content}>
          <h1 className={styles.title}>Подключение личного кабинета</h1>
          <div className={styles.formContainer}>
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
                label="Ozon"
                checked={selected === 'option2'}
                onChange={(e) => setSelected(e.target.value)}
                disabled={true}
              />
            </div>
            <Textarea
              error={error}
              placeholder="Введите токен"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              rows={4}
              required
              onKeyDown={(e) => {
                if (e.key === ' ' || e.key === 'Tab' || e.key === 'Enter') {
                  e.preventDefault();
                }
              }}
              onPaste={(e) => {
                e.preventDefault();
                const pastedText = e.clipboardData.getData('text/plain').replace(/\s/g, '');

                setToken(pastedText);
              }}
            />
            <ToastAnchor />
            <div className={styles.tokenHelp}>
              <LinkButton
                onClick={handleToggleInstruction}
                icon={<ChevronDownIcon width={16} height={16} color="var(--color-primary-600)" />}
                iconRotated={showInstruction}
              >
                Где взять токен
              </LinkButton>
              <InstructionButton
                buttonText="Инструкция"
                modalImageSrc="/images/info.png"
                className={styles.tokenHelpButton}
                disabled={loading}
              />
            </div>
            {showInstruction && (
              <div className={styles.instructionBox}>
                <Image
                  src="/images/instruction-how-create-token.png"
                  alt="How create toket"
                  width={800}
                  height={600}
                />
              </div>
            )}
            <div className={styles.buttonsContainer}>
              <Button
                onClick={startProcess}
                className={styles.submitButton}
                size="lg"
                disabled={loading}
              >
                {loading ? <Spinner /> : 'Подключить'}
              </Button>
              <Button
                onClick={() => router.push(settingsRoute)}
                className={styles.skipMainButton}
                size="lg"
                variant="secondary"
                disabled={loading}
              >
                Пропустить
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Modal isOpen={isSuccessModalOpen} size="md">
        <div className={styles.successModal}>
          <Image
            src="/images/success.png"
            alt="Success"
            className={styles.successImage}
            width={200}
            height={200}
          />
          <h1 className={styles.successTitle}>Добро пожаловать в 10Х</h1>
          <p className={styles.successDescription}>
            Для вашего первого визита, мы подготовили небольшой видео ролик, который поможет вам
            понять принцип работы с системой.
          </p>
          <div className={styles.successButtons}>
            {/*<Button onClick={handleOpenVideo} className={styles.successButton} size="lg">*/}
            {/*  Посмотреть ролик*/}
            {/*</Button>*/}
            <Button onClick={handleSkipToSettings} className={styles.successButton} size="lg">
              Далее
            </Button>
            {/*<div onClick={handleSkipToSettings} className={styles.skipButton}>*/}
            {/*  Пропустить*/}
            {/*</div>*/}
          </div>
        </div>
      </Modal>

      <Modal isOpen={isVideoModalOpen} size="lg">
        <div className={styles.videoModal}>
          <div className={styles.videoContainer}>
            <iframe
              width="100%"
              height="315"
              src="https://vk.com/video_ext.php?oid=-22822305&id=456241864&hd=2"
              title="Обучающий ролик"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className={styles.videoIframe}
            ></iframe>
          </div>
          <Button onClick={handleSkipToSettings} className={styles.videoButton} size="lg">
            Перейти в настройки
          </Button>
        </div>
      </Modal>
    </div>
  );
}

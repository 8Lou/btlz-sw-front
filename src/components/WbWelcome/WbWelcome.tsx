'use client';
import React, { useState } from 'react';
import Button from '@/shared/ui/button/Button';
import { addWbCabinetToken } from '@/api/api';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthRedirect } from '@/hooks/useAuthRedirect';
import Spinner from '@/shared/ui/spinner/Spinner';
import { routes } from '@/routes/routes';
import Radio from '@/shared/ui/radio/Radio';
import Modal from '@/shared/ui/modal/Modal';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import Logo10X from '../../../public/images/icons/Logo10X';
import { ToastType } from '@/contexts/ToastContext/types';
import ChevronDownIcon from '../../../public/images/icons/ChevronDownIcon';
import styles from './WbWelcome.module.scss';
import ToastAnchor from '@/hooks/ToastAnchor';
import { Textarea } from '@/shared/ui/textarea/Textarea';
import { LinkButton } from '@/shared/ui/link-button';

export default function WbWelcome() {
  const { isAuth, isLoading } = useAuthRedirect();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState('');
  const [selected, setSelected] = useState('option1');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [showInstruction, setShowInstruction] = useState(false);
  const [error, setError] = useState(false);
  const { showToast } = useToast();
  const workspaceId = String(user?.workspaceIds?.[0]);

  const startProcess = async () => {
    if (!token || !workspaceId) {
      showToast('Введите токен и убедитесь, что рабочее пространство выбрано', ToastType.Error);
      setError(true);
      return;
    }

    setLoading(true);
    try {
      await addWbCabinetToken(token, workspaceId);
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

  const handleOpenVideo = () => {
    setIsSuccessModalOpen(false);
    setIsVideoModalOpen(true);
  };

  const handleSkipToSettings = () => {
    setIsModalOpen(false);
    setIsSuccessModalOpen(false);
    setIsVideoModalOpen(false);
    window.location.href = routes.SPACE_SETTINGS(workspaceId);
  };

  const handleToggleInstruction = () => {
    setShowInstruction(!showInstruction);
  };

  if (isLoading) {
    return (
      <div className={styles.loadingContainer}>
        <Spinner size="8" color="blue-500" />
      </div>
    );
  }

  if (!isAuth) return null;

  return (
    <div className={styles.container}>
      <div className={styles.leftPanel}>
        <img
          src="/images/backgrounds/login_background.png"
          alt="Welcome Background"
          className={styles.backgroundImage}
        />
        <div className={styles.logoContainer}>
          <Logo10X width={96} height={39} />
          <span className={styles.logoText}>Автоматизированная система аналитики</span>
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
                label="OZON"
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
            <div className={styles.tokenHelp}>
              <LinkButton
                onClick={handleToggleInstruction}
                icon={
                  <ChevronDownIcon
                    width={16}
                    height={16}
                    color="#5911B7"
                    className={`${styles.chevronIcon} ${showInstruction ? styles.rotated : ''}`}
                  />
                }
                iconRotated={showInstruction}
              >
                Где взять токен
              </LinkButton>

              <LinkButton onClick={() => setIsModalOpen(true)} className={styles.tokenHelpButton}>
                Инструкция
              </LinkButton>
            </div>
            {showInstruction && (
              <div className={styles.instructionBox}>
                <img src="/images/instruction-how-create-token.png" alt="How create toket" />
              </div>
            )}
            <ToastAnchor />
            <Button
              onClick={startProcess}
              className={styles.submitButton}
              size="lg"
              disabled={loading}
            >
              {loading ? <Spinner size="8" color="white" /> : 'Подключить'}
            </Button>
          </div>
        </div>
      </div>

      <Modal isOpen={isModalOpen} size="md">
        <img src="/images/info.png" alt="Welcome Background" className={styles.modalImage} />
        <Button
          onClick={() => setIsModalOpen(false)}
          className={styles.modalButton}
          size="lg"
          disabled={loading}
        >
          Все понятно, спасибо!
        </Button>
      </Modal>

      <Modal isOpen={isSuccessModalOpen} size="md">
        <div className={styles.successModal}>
          <img src="/images/success.png" alt="Success" className={styles.successImage} />
          <h1 className={styles.successTitle}>Добро пожаловать в 10Х</h1>
          <p className={styles.successDescription}>
            Для вашего первого визита, мы подготовили небольшой видео ролик, который поможет вам
            понять принцип работы с системой.
          </p>
          <div className={styles.successButtons}>
            <Button onClick={handleOpenVideo} className={styles.successButton} size="lg">
              Посмотреть ролик
            </Button>
            <div onClick={handleSkipToSettings} className={styles.skipButton}>
              Пропустить
            </div>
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

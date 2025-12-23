'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { verifyEmail } from '@/api/api';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { routes } from '@/routes/routes';
import Logo10X from '../../../public/images/icons/Logo10X';
import {ToastType} from "@/contexts/ToastContext/types";
import styles from './VerifyEmail.module.scss';

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isVerifying, setIsVerifying] = useState(true);
  const [isVerified, setIsVerified] = useState(false);
  const [hasError, setHasError] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    const verifyEmailToken = async () => {
      if (isVerified || hasError) return;

      const token = searchParams?.get('token');

      if (!token) {
        showToast('Токен подтверждения не найден', ToastType.Error);
        setIsVerifying(false);
        setHasError(true);
        return;
      }

      try {
        await verifyEmail<{ message: string }>(token);
        setIsVerified(true);
        showToast('Email успешно подтвержден', ToastType.Access);
        router.push(routes.LOGIN);
      } catch (error) {
        showToast(
          error instanceof Error ? error.message : 'Ошибка при подтверждении email',
          ToastType.Error,
        );
        setIsVerifying(false);
        setHasError(true);
      }
    };

    verifyEmailToken();
  }, [isVerified, hasError, router, searchParams, showToast]);

  return (
    <div className={styles.container}>
      <div className={styles.leftPanel}>
        <Image
          src="/images/backgrounds/login_background.png"
          alt="Login Background"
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
          <h1 className={styles.title}>
            Подтверждение email
          </h1>
          {isVerifying ? (
            <div className={styles.verifyingContainer}>
              <div className={styles.spinner}></div>
              <p className={styles.verifyingText}>Подтверждаем ваш email...</p>
            </div>
          ) : hasError ? (
            <div className={styles.errorContainer}>
              <p className={styles.errorText}>Ошибка при подтверждении email</p>
              <button
                onClick={() => router.push(routes.LOGIN)}
                className={styles.backButton}
              >
                Вернуться на страницу входа
              </button>
            </div>
          ) : (
            <p className={styles.successText}>10X - CRM система для маркетплейсов</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmail() {
  return (
    <Suspense
      fallback={
        <div className={styles.suspenseContainer}>
          <div className={styles.suspenseSpinner}></div>
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}

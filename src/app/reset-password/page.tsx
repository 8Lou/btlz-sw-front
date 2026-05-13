'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { resetPassword } from '@/api/api';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { routes } from '@/routes/routes';
import Button from '@/shared/ui/button/Button';
import Spinner from '@/shared/ui/spinner/Spinner';
import Input from '@/shared/ui/input/Input';
import Logo10X from '@/icons/Logo10X';
import { PasswordVisibilityToggle } from '@/features/toggle-password-visibility';
import { ToastType } from '@/contexts/ToastContext/types';
import styles from './ResetPassword.module.scss';

const ResetPasswordContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast({ isShortVariant: true });
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isReset, setIsReset] = useState(false);
  const [error, setError] = useState(false);

  const token = searchParams?.get('token');

  useEffect(() => {
    if (!token) {
      showToast('Токен сброса пароля не найден', ToastType.Error);
      setError(true);
      router.push(routes.LOGIN);
    }
  }, [token, router, showToast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!token) {
      showToast('Токен сброса пароля не найден', ToastType.Error);
      setError(true);

      return;
    }

    if (password.length < 6) {
      showToast('Пароль должен содержать минимум 6 символов', ToastType.Error);
      setError(true);

      return;
    }

    if (password !== confirmPassword) {
      showToast('Пароли не совпадают', ToastType.Error);
      setError(true);

      return;
    }

    try {
      setLoading(true);
      await resetPassword<{ message: string }>(token, password);
      setIsReset(true);
      showToast('Пароль успешно изменен', ToastType.Access);
      setTimeout(() => {
        router.push(routes.LOGIN);
      }, 2000);
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'Ошибка при сбросе пароля',
        ToastType.Error,
      );
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return null;
  }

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
          <h1 className={styles.title}>Сброс пароля</h1>

          {isReset ? (
            <div className={styles.successContainer}>
              <p className={styles.successMessage}>
                Ваш пароль успешно изменен. Сейчас вы будете перенаправлены на страницу входа.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className={styles.form} noValidate>
              <Input
                error={error}
                label="Новый пароль"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Введите новый пароль"
                postfixIcon={<PasswordVisibilityToggle />}
                required
              />

              <Input
                error={error}
                label="Подтвердите пароль"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Повторите новый пароль"
                postfixIcon={<PasswordVisibilityToggle />}
                required
              />

              <Button type="submit" className={styles.submitButton} disabled={loading}>
                {loading ? <Spinner /> : 'Сохранить новый пароль'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ResetPassword() {
  return (
    <Suspense
      fallback={
        <div className={styles.suspenseContainer}>
          <div className={styles.spinner}></div>
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}

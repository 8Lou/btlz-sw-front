'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { requestPasswordReset } from '@/api/api';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { routes } from '@/routes/routes';
import Button from '@/shared/ui/button/Button';
import Link from 'next/link';
import Spinner from '@/shared/ui/spinner/Spinner';
import Input from '@/shared/ui/input/Input';
import Logo10X from '../../../public/images/icons/Logo10X';
import ToastAnchor from '@/hooks/ToastAnchor';
import { ToastType } from '@/contexts/ToastContext/types';
import styles from './ForgotPassword.module.scss';

export default function ForgotPassword() {
  const router = useRouter();
  const { showToast } = useToast({ isShortVariant: true });
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      showToast('Пожалуйста, введите email', ToastType.Error);
      setError(true);
      return;
    }

    try {
      setLoading(true);
      await requestPasswordReset<{ message: string }>(email);
      setIsSubmitted(true);
      showToast(
        'Инструкции по восстановлению пароля отправлены на ваш email. Пожалуйста, проверьте также папку "Спам" или "Промоакции", если письмо не пришло в течение нескольких минут',
        ToastType.Access,
      );
    } catch (error) {
      console.error(error instanceof Error && error.message)
      showToast('Ошибка при запросе восстановления пароля',
        ToastType.Error,
      );
      setError(true);
    } finally {
      setLoading(false);
    }
  };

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

      <div className={`${styles.rightPanel} ${isSubmitted ? styles.submitted : ''}`}>
        <div className={styles.content}>
          <h1 className={styles.title}>
            Восстановление доступа
          </h1>
          {!isSubmitted && (
            <div className={styles.description}>Введите email, указанный при регистрации</div>
          )}

          {isSubmitted ? (
            <div className={styles.successContainer}>
              <p className={styles.successMessage}>
                Мы выслали инструкцию по восстановлению доступа на {email}
              </p>
              <Button
                onClick={() => router.push(routes.LOGIN)}
                className={styles.successButton}
                size="lg"
              >
                Ок
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className={styles.form} noValidate>
              <Input
                error={error}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                required
              />

              <ToastAnchor />

              <Button
                type="submit"
                className={styles.submitButton}
                disabled={loading || !email.trim()}
                size="lg"
              >
                {loading ? <Spinner /> : 'Подтвердить'}
              </Button>

              <div className={styles.backLink}>
                <Link href={routes.LOGIN} className={styles.backLinkText}>
                  Назад
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

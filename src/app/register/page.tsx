'use client';

import React, { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { routes } from '@/routes/routes';
import Button from '@/shared/ui/button/Button';
import { register } from '@/api/api';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ResponseMessage } from '@/shared/types/types';
import Spinner from '@/shared/ui/spinner/Spinner';
import Input from '@/shared/ui/input/Input';
import Link from 'next/link';
import { PasswordVisibilityToggle } from '@/features/toggle-password-visibility';
import Logo10X from '@/icons/Logo10X';
import ToastAnchor from '@/hooks/ToastAnchor';
import { ToastType } from '@/contexts/ToastContext/types';
import styles from './RegistrationPage.module.scss';

const RegistrationForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { showToast } = useToast({ isShortVariant: true });
  const searchParams = useSearchParams();
  const invitationToken = searchParams?.get('invitationToken');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== passwordConfirm) {
      showToast('Пароли не совпадают', ToastType.Warning);

      return;
    }

    setLoading(true);
    register<ResponseMessage>(email, name, password, invitationToken || null)
      .then((response) => {
        if (response.success) {
          showToast(response.message, ToastType.Access);
          router.push(routes.LOGIN);
        } else {
          showToast(response.message, ToastType.Warning);
        }
      })
      .catch((err) => {
        showToast(err.message, ToastType.Error);
      })
      .finally(() => {
        setLoading(false);
      });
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

      <div className={styles.rightPanel}>
        <div className={styles.content}>
          <h1 className={styles.title}>Регистрация</h1>
          <form onSubmit={handleSubmit} className={styles.form}>
            <Input
              placeholder="Ваше Имя"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              placeholder="Ваш Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              placeholder="Придумайте пароль"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              postfixIcon={<PasswordVisibilityToggle />}
              required
            />
            <Input
              placeholder="Повторите пароль"
              type="password"
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
              postfixIcon={<PasswordVisibilityToggle />}
              required
            />

            <ToastAnchor />

            <Button
              type="submit"
              className={styles.submitButton}
              disabled={loading || !name || !email || !password || !passwordConfirm}
              size="lg"
            >
              {loading ? <Spinner /> : 'Зарегистрироваться'}
            </Button>
          </form>
          <div className={styles.loginContainer}>
            Уже были у нас?
            <Link href={routes.LOGIN} className={styles.loginLink}>
              Войдите
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RegistrationPage() {
  return (
    <Suspense
      fallback={
        <div className={styles.container}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: '100vh',
            }}
          >
            <Spinner />
          </div>
        </div>
      }
    >
      <RegistrationForm />
    </Suspense>
  );
}

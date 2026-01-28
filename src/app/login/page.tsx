'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { login } from '@/api/api';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { routes } from '@/routes/routes';
import { useAuth } from '@/contexts/AuthContext';
import Spinner from '@/shared/ui/spinner/Spinner';
import Input from '@/shared/ui/input/Input';
import Button from '@/shared/ui/button/Button';
import { PasswordVisibilityToggle } from '@/features/toggle-password-visibility';
import { LoginResponse } from '@/shared/types/types';
import Link from 'next/link';
import Logo10X from '@/icons/Logo10X';
import ToastAnchor from '@/hooks/ToastAnchor';
import { ToastType } from '@/contexts/ToastContext/types';
import styles from './LoginPage.module.scss';

export default function LoginPage() {
  const [error, setError] = useState(false);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [password, setPassword] = useState('');
  const [redirectPath, setRedirectPath] = useState<string | null>(null);
  const router = useRouter();
  const { showToast } = useToast({ isShortVariant: true });
  const { setLogin, isAuth, isLoading, user } = useAuth();

  useEffect(() => {
    if (!isLoading && isAuth && user) {
      const workspaceId = String(user.workspaceIds?.[0]);
      if (user.hasCabinets) {
        router.push(routes.SETTINGS(workspaceId));
      } else {
        router.push(routes.WELCOME);
      }
    }
  }, [isAuth, isLoading, user, router]);

  useEffect(() => {
    if (redirectPath && isAuth) {
      router.push(redirectPath);
      setRedirectPath(null);
    }
  }, [isAuth, redirectPath, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    login<LoginResponse>(email, password)
      .then((response) => {
        const token = response?.data?.access_token;

        if (!token) {
          throw new Error('No token received');
        }

        showToast(response?.message, ToastType.Access);
        localStorage.setItem('token', token);

        setLogin(token, response?.data?.user);

        const workspaceId = String(response?.data?.user?.workspaceIds?.[0]);

        // Сохраняем путь для редиректа, редирект произойдет в useEffect после обновления isAuth
        if (response?.data?.user?.hasCabinets) {
          setRedirectPath(routes.SETTINGS(workspaceId));
        } else {
          setRedirectPath(routes.WELCOME);
        }
      })
      .catch((err) => {
        showToast(`${err.message}`, ToastType.Error);
        setError(true);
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
          <h1 className={styles.title}>Авторизация</h1>
          <form onSubmit={handleSubmit} className={styles.form} noValidate>
            <Input
              error={error}
              placeholder="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <div className={styles.passwordContainer}>
              <Input
                error={error}
                placeholder="Пароль"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                postfixIcon={<PasswordVisibilityToggle />}
              />
              <Link
                href={routes.FORGOT_PASSWORD}
                className={styles.forgotPasswordLink}
              >
                Забыли пароль?
              </Link>
            </div>
            <ToastAnchor />
            <Button
              variant={!email || !password ? 'primary-disabled' : 'primary'}
              type="submit"
              className={styles.submitButton}
              disabled={loading}
              size="lg"
            >
              {loading ? <Spinner /> : 'Войти'}
            </Button>
            <div className={styles.registerContainer}>
              Впервые тут?
              <Link href={routes.REGISTER} className={styles.registerLink}>
                Зарегистрируйтесь
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

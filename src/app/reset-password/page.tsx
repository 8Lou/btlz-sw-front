'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { resetPassword } from '@/api/api';
import { useToast } from '@/hooks/ToastContext';
import { routes } from '@/routes/routes';
import Button from '@/shared/ui/button/Button';
import Spinner from "@/shared/ui/spinner/Spinner";
import Input from '@/shared/ui/input/Input';
import Logo10X from "../../../public/images/icons/Logo10X";

function ResetPasswordContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { showToast } = useToast();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [isReset, setIsReset] = useState(false);

    const token = searchParams?.get('token');

    useEffect(() => {
        if (!token) {
            showToast('Токен сброса пароля не найден', 'error');
            router.push(routes.LOGIN);
        }
    }, [token, router, showToast]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!token) {
            showToast('Токен сброса пароля не найден', 'error');
            return;
        }

        if (password.length < 6) {
            showToast('Пароль должен содержать минимум 6 символов', 'error');
            return;
        }

        if (password !== confirmPassword) {
            showToast('Пароли не совпадают', 'error');
            return;
        }

        try {
            setLoading(true);
            await resetPassword<{ message: string }>(token, password);
            setIsReset(true);
            showToast('Пароль успешно изменен', 'access');
            setTimeout(() => {
                router.push(routes.LOGIN);
            }, 2000);
        } catch (error) {
            showToast(error instanceof Error ? error.message : 'Ошибка при сбросе пароля', 'error');
        } finally {
            setLoading(false);
        }
    };

    if (!token) {
        return null;
    }

  return (
    <div className="min-h-screen flex">
      <div className="w-1/2 relative flex items-center justify-center overflow-hidden">
        <img 
          src="/images/backgrounds/login_background.png"
          alt="Login Background" 
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute top-16 left-16 z-20 flex gap-3 items-center">
            <Logo10X width={96} height={39}/>
          <span className="text-logo">
            Автоматизированная система аналитики
          </span>
        </div>
      </div>

      <div className="w-1/2 flex items-center justify-center">
        <div className="w-full max-w-md">
          <h1 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
            Сброс пароля
          </h1>
          
          {isReset ? (
            <div className="text-center">
              <p className="text-gray-600 mb-6">
                Ваш пароль успешно изменен. Сейчас вы будете перенаправлены на страницу входа.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Новый пароль"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Введите новый пароль"
                togglePassword={true}
                required
              />

              <Input
                label="Подтвердите пароль"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Повторите новый пароль"
                togglePassword={true}
                required
              />

              <Button
                type="submit"
                className="w-full"
                disabled={loading}
              >
                {loading ? <Spinner size="8" color="white"/> : 'Сохранить новый пароль'}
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
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        }>
            <ResetPasswordContent />
        </Suspense>
    );
}

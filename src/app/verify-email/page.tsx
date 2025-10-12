'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { verifyEmail } from '@/api/api';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { routes } from '@/routes/routes';
import Logo10X from '../../../public/images/icons/Logo10X';
import {ToastType} from "@/contexts/ToastContext/types";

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
    <div className="min-h-screen flex">
      <div className="w-1/2 relative flex items-center justify-center overflow-hidden">
        <img
          src="/images/backgrounds/login_background.png"
          alt="Login Background"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute top-16 left-16 z-20 flex gap-3 items-center">
          <Logo10X width={96} height={39} />
          <span className="text-logo">Автоматизированная система аналитики</span>
        </div>
      </div>

      <div className="w-1/2 flex items-center justify-center">
        <div className="w-full max-w-md">
          <h1 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
            Подтверждение email
          </h1>
          {isVerifying ? (
            <div className="flex flex-col items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
              <p className="text-gray-600 text-center">Подтверждаем ваш email...</p>
            </div>
          ) : hasError ? (
            <div className="text-center">
              <p className="text-red-600 mb-4">Ошибка при подтверждении email</p>
              <button
                onClick={() => router.push(routes.LOGIN)}
                className="text-[#762ADA] hover:underline"
              >
                Вернуться на страницу входа
              </button>
            </div>
          ) : (
            <p className="text-gray-600 mb-4 text-center">10X - CRM система для маркетплейсов</p>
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
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}

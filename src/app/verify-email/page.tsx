'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { verifyEmail } from '@/api/api';
import { useToast } from '@/hooks/ToastContext';
import { routes } from '@/routes/routes';

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isVerifying, setIsVerifying] = useState(true);
  const [isVerified, setIsVerified] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    const verifyEmailToken = async () => {
      if (isVerified) return;
      
      const token = searchParams.get('token');
      
      if (!token) {
        showToast('Токен подтверждения не найден', 'error');
        setIsVerifying(false);
        return;
      }

      try {
        await verifyEmail<{ message: string }>(token);
        setIsVerified(true);
        showToast('Email успешно подтвержден', 'access');
        router.push(routes.LOGIN);
      } catch (error) {
        showToast(error instanceof Error ? error.message : 'Ошибка при подтверждении email', 'error');
        setIsVerifying(false);
      }
    };

    verifyEmailToken();
  }, [isVerified, router, searchParams, showToast]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
          Подтверждение email
        </h1>
        {isVerifying ? (
          <div className="flex flex-col items-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
            <p className="text-gray-600 text-center">
              Подтверждаем ваш email...
            </p>
          </div>
        ) : (
          <p className="text-gray-600 mb-4 text-center">
            10X - CRM система для маркетплейсов
          </p>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmail() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    }>
      <VerifyEmailContent />
    </Suspense>
  );
}

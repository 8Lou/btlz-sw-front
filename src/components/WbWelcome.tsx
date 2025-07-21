"use client"
import React, { useState } from 'react';
import { FileCode2, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import Button from '@/shared/ui/button/Button';
import { addWbCabinetToken } from '@/api/api';
import {useAuth} from "@/contexts/AuthContext";
import {useAuthRedirect} from "@/hooks/useAuthRedirect";
import Spinner from "@/shared/ui/spinner/Spinner";
import {routes} from "@/routes/routes";
import Link from "next/link";
import Input from "@/shared/ui/input/Input";

const steps = [
  'Проверка токена',
  'Получение данных',
  'Завершение...'
];

type ProcessState = 'idle' | 'processing' | 'success' | 'error';

export default function WbWelcome() {
  const { isAuth, isLoading } = useAuthRedirect();
  const {user} = useAuth();
  const [process, setProcess] = useState<ProcessState>('idle');
  const [step, setStep] = useState(0);
  const [token, setToken] = useState('');
  const [error, setError] = useState<string | null>(null);
  const workspaceId = String(user?.workspaceIds?.[0]);

  const startProcess = async () => {
    setProcess('processing');
    setStep(0);
    setError(null);
    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep++;
      if (currentStep < steps.length) {
        setStep(currentStep);
      } else {
        clearInterval(interval);
      }
    }, 1200);
    try {
      // Ждём окончания анимации (steps.length * 1200)
      await new Promise(res => setTimeout(res, steps.length * 1200));
      console.log(token, workspaceId)
      if (!token || !workspaceId) throw new Error('Введите токен и убедитесь, что рабочее пространство выбрано');
      const response = await addWbCabinetToken(token, workspaceId);
      console.log(response)
      setProcess('success');
    }catch (e: unknown) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError('Не удалось добавить токен');
      }
      setProcess('error');
    }
  };

  const reset = () => {
    setProcess('idle');
    setStep(0);
    setToken('');
    setError(null);
  };

  if (isLoading) {
    return (
        <div className="min-h-screen flex items-center justify-center">
          <Spinner size="8" color="blue-500" />
        </div>
    );
  }

  if (!isAuth) return null;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-white">
      <div className="flex flex-col items-center gap-6 p-10 bg-white rounded-2xl shadow-xl border border-blue-100">
        <FileCode2 className="w-16 h-16 text-blue-500 mb-2" />
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Добро пожаловать!</h1>
        <p className="text-gray-500 text-lg text-center max-w-md mb-4">
          Для начала работы добавьте токен Wildberries API. Это позволит подключить ваш кабинет и начать анализ данных.
        </p>
        {process === 'idle' && (
          <>
            <Input
                label="Введите токен Wildberries"
                placeholder="eyJhbGciOiJFUzI..."
                value={token}
                onChange={e => setToken(e.target.value)}
            />
            <Button onClick={startProcess} variant="primary" size="lg" disabled={!token}>
              <FileCode2 className="w-5 h-5 mr-2" />Добавить токен
            </Button>
            {error && <div className="text-red-500 text-sm mt-2">{error}</div>}
          </>
        )}
        {process === 'processing' && (
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-10 h-10 text-blue-400 animate-spin" />
            <div className="w-64 bg-blue-100 rounded-full h-2 overflow-hidden">
              <div
                className="bg-blue-500 h-2 rounded-full transition-all duration-700"
                style={{ width: `${((step + 1) / steps.length) * 100}%` }}
              />
            </div>
            <div className="text-blue-700 font-medium text-lg mt-2">
              {steps[step]}
            </div>
          </div>
        )}
        {process === 'success' && (
          <div className="flex flex-col items-center gap-3">
            <CheckCircle2 className="w-12 h-12 text-green-500" />
            <div className="text-green-700 text-xl font-semibold">Токен успешно добавлен!</div>
            <Link href={routes.SPACE_SETTINGS(workspaceId)}>
              <Button variant="primary">Войти в систему</Button>
            </Link>
          </div>
        )}
        {process === 'error' && (
          <div className="flex flex-col items-center gap-3">
            <XCircle className="w-12 h-12 text-red-500" />
            <div className="text-red-700 text-xl font-semibold">Ошибка при добавлении токена</div>
            {error && <div className="text-red-500 text-sm">{error}</div>}
            <Button onClick={reset} variant="outline">Попробовать снова</Button>
          </div>
        )}
      </div>
    </div>
  );
} 
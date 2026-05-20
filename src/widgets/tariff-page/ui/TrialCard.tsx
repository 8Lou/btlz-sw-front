'use client';

import clsx from 'clsx';
import { Sparkles } from 'lucide-react';
import { TG_BOT_LINK } from '@/shared/consts/tg-bot';

const TRIAL_DURATION_DAYS = 3;

export const TrialCard = () => {
  const handleActivateClick = () => {};

  return (
    <div className="mb-5 rounded-2xl border-2 border-primary-200 bg-primary-light p-6 shadow-sm">
      <div className="mb-3 flex items-center gap-2">
        <Sparkles size={20} className="text-primary-500" aria-hidden />
        <h3 className="text-lg font-semibold text-gray-900">
          Пробный тариф — {TRIAL_DURATION_DAYS} дня бесплатно
        </h3>
      </div>

      <p className="mb-4 text-sm leading-relaxed text-gray-700">
        Получите полный доступ к системе на {TRIAL_DURATION_DAYS} дня. Включены тариф <b>Про</b>,
        модули <b>Джем + Точки входа</b> и <b>Фин отчётность</b>, лимит <b>10 активных SKU</b>.
      </p>

      <ul className="mb-5 grid grid-cols-2 gap-x-4 gap-y-1 text-[13px] text-gray-700">
        <li>• Все инструменты системы</li>
        <li>• Карта не требуется</li>
        <li>• Модули Джем и Фин включены</li>
        <li>• Менеджер поможет настроить</li>
      </ul>

      <a
        href={TG_BOT_LINK}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleActivateClick}
        className={clsx(
          'inline-flex items-center justify-center rounded-xl bg-primary-500 px-6 py-2.5',
          'text-sm font-semibold text-white transition-colors hover:bg-primary-600',
        )}
      >
        Активировать систему
      </a>
      <p className="mt-2 text-xs text-gray-500">
        Откроется Telegram-бот @X10_support_bot для связи с менеджером
      </p>
    </div>
  );
};

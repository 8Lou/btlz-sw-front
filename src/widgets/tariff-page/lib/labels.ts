import type { ModuleKey } from '@/entities/tariff';

export const MODULE_LABEL: Record<ModuleKey, string> = {
  gem: 'Gem',
  fin: 'Fin',
};

export const IN_SUBSCRIPTION_BADGE_CLASS =
  'rounded-full bg-gray-100 px-2 py-0.5 text-2xs font-medium text-gray-600';

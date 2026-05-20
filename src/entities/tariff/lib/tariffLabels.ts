import type { DurationDays, ModuleKey, TariffKey } from '../model/types';

export const TARIFF_NAMES: Record<TariffKey, string> = {
  trial: 'Пробный',
  micro: 'Микро',
  pro: 'Про',
};

export const MODULE_NAMES: Record<ModuleKey, string> = {
  gem: 'Джем + Точки входа',
  fin: 'Фин отчётность',
};

export const DURATION_LABELS: Record<DurationDays, string> = {
  3: '3 дня',
  30: '1 месяц',
  60: '2 месяца',
  90: '3 месяца',
  180: '6 месяцев',
  360: '12 месяцев',
};

export const PURCHASE_DURATION_OPTIONS: DurationDays[] = [30, 60, 90, 180, 360];

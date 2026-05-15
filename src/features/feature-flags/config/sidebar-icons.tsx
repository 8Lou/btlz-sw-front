'use client';

import type { ComponentType } from 'react';
import ChecklistIcon from '@/icons/ChecklistIcon';
import EntryPointsIcon from '@/icons/EntryPointsIcon';
import ExternalCostsIcon from '@/icons/ExternalCostsIcon';
import FinReportSKUIcon from '@/icons/FinReportSKUIcon';
import JamIcon from '@/icons/JamIcon';
import OPIUIcon from '@/icons/OPIUIcon';
import PromotionsIcon from '@/icons/PromotionsIcon';
import RNPIcon from '@/icons/RNPIcon';
import StockIcon from '@/icons/StockIcon';
import TelegramReportIcon from '@/icons/TelegramReportIcon';
import UnitIcon from '@/icons/UnitIcon';
import type { SidebarIconId } from '../model/types';

export const SIDEBAR_ICONS: Record<SidebarIconId, ComponentType<{ color: string }>> = {
  rnp: RNPIcon,
  checklist: ChecklistIcon,
  unit: UnitIcon,
  promotions: PromotionsIcon,
  opiu: OPIUIcon,
  'fin-report-sku': FinReportSKUIcon,
  jam: JamIcon,
  stock: StockIcon,
  'telegram-report': TelegramReportIcon,
  'external-costs': ExternalCostsIcon,
  'entry-points': EntryPointsIcon,
  planning: UnitIcon,
};

'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useWorkspaceNavigation } from '@/hooks/useWorkspaceNavigation';
import ChatIcon from '@/icons/ChatIcon';
import ChecklistIcon from '@/icons/ChecklistIcon';
import EntryPointsIcon from '@/icons/EntryPointsIcon';
import ExternalCostsIcon from '@/icons/ExternalCostsIcon';
import FinReportSKUIcon from '@/icons/FinReportSKUIcon';
import JamIcon from '@/icons/JamIcon';
import Logo10X from '@/icons/Logo10X';
import OPIUIcon from '@/icons/OPIUIcon';
import PrevIcon from '@/icons/PrevIcon';
import PromotionsIcon from '@/icons/PromotionsIcon';
import RNPIcon from '@/icons/RNPIcon';
import StockIcon from '@/icons/StockIcon';
import TelegramReportIcon from '@/icons/TelegramReportIcon';
import TgIcon from '@/icons/TgIcon';
import UnitIcon from '@/icons/UnitIcon';
import { routes } from '@/routes/routes';
import { ENABLED_PAGES, isPageEnabled } from '@/shared/guards/enabledPages';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import { getRoute } from '@/shared/utils/getRoute';
import clsx from 'clsx';
import Link from 'next/link';
import { useParams, usePathname } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { PlanningGroup } from './Sidebar/PlanningGroup';
import styles from './Sidebar/Sidebar.module.scss';
import { SidebarButton } from './Sidebar/SidebarButton';

const LINKS = {
  FOUNDER_CH: 'https://t.me/kozir_mp',
  TECH_SUPPORT_CH: 'https://t.me/tenXsupport_bot',
} as const;

export default function Sidebar() {
  const params = useParams();
  const pathname = usePathname();
  const { user } = useAuth();
  const urlId = params?.id as string;
  const userWorkspaceId = user?.workspaceIds?.[0];
  const workspaceId = urlId || (userWorkspaceId ? String(userWorkspaceId) : undefined);
  const currentWorkspaceId = workspaceId ? Number(workspaceId) : undefined;
  const [isCollapsed, setIsCollapsed] = useState(true);
  const { navigateToWorkspaceRoute } = useWorkspaceNavigation();

  useEffect(() => {
    const event = new CustomEvent('sidebarToggle', {
      detail: { isCollapsed },
    });

    window.dispatchEvent(event);
  }, [isCollapsed]);

  const isActiveRoute = (href: string) => {
    if (!href) return false;

    return pathname === href;
  };

  const items = [
    {
      href: getRoute(routes.RNP, workspaceId),
      label: 'РНП',
      icon: RNPIcon,
      requiresWorkspace: true,
      enabled: isPageEnabled(ENABLED_PAGES.RNP, currentWorkspaceId),
    },
    {
      href: getRoute(routes.CHECKLIST, workspaceId),
      label: 'Чек-лист',
      icon: ChecklistIcon,
      requiresWorkspace: false,
      enabled: isPageEnabled(ENABLED_PAGES.Checklist, currentWorkspaceId),
    },
    {
      href: '',
      label: 'Сводный чек-лист',
      icon: ChecklistIcon,
      requiresWorkspace: false,
      enabled: isPageEnabled(ENABLED_PAGES.ConsolidatedChecklist, currentWorkspaceId),
    },
    {
      href: getRoute(routes.UNIT, workspaceId),
      label: 'Unit',
      icon: UnitIcon,
      requiresWorkspace: false,
      enabled: isPageEnabled(ENABLED_PAGES.Unit, currentWorkspaceId),
    },
    {
      href: getRoute(routes.PROMOTIONS, workspaceId),
      label: 'Раздачи',
      icon: PromotionsIcon,
      requiresWorkspace: false,
      enabled: isPageEnabled(ENABLED_PAGES.Promotions, currentWorkspaceId),
    },
    {
      href: '',
      label: 'ОпиУ',
      icon: OPIUIcon,
      requiresWorkspace: false,
      enabled: isPageEnabled(ENABLED_PAGES.OPIU, currentWorkspaceId),
    },
    {
      href: '',
      label: 'Фин отчет SKU',
      icon: FinReportSKUIcon,
      requiresWorkspace: false,
      enabled: isPageEnabled(ENABLED_PAGES.FinReportSKU, currentWorkspaceId),
    },
    {
      href: getRoute(routes.JAM, workspaceId),
      label: 'Джем',
      icon: JamIcon,
      requiresWorkspace: false,
      enabled: isPageEnabled(ENABLED_PAGES.Jam, currentWorkspaceId),
    },
    {
      href: '',
      label: 'Акции',
      icon: StockIcon,
      requiresWorkspace: false,
      enabled: isPageEnabled(ENABLED_PAGES.Stock, currentWorkspaceId),
    },
    {
      href: '',
      label: 'Отчет Telegram',
      icon: TelegramReportIcon,
      requiresWorkspace: false,
      enabled: isPageEnabled(ENABLED_PAGES.TelegramReport, currentWorkspaceId),
    },
    {
      href: getRoute(routes.EXTERNAL_COSTS, workspaceId),
      label: 'Внешние расходы',
      icon: ExternalCostsIcon,
      requiresWorkspace: true,
      enabled: isPageEnabled(ENABLED_PAGES.ExternalCosts, currentWorkspaceId),
    },
    {
      href: getRoute(routes.ENTRY_POINTS, workspaceId),
      label: 'Точки входа',
      icon: EntryPointsIcon,
      requiresWorkspace: true,
      enabled: isPageEnabled(ENABLED_PAGES.EntryPoints, currentWorkspaceId),
    },
  ];

  return (
    <aside className={styles.sidebar} style={{ width: isCollapsed ? 60 : 280 }}>
      <div
        className={styles.logoContainer}
        style={{
          justifyContent: isCollapsed ? 'center' : 'flex-start',
          paddingLeft: 12,
          paddingRight: 12,
        }}
      >
        <div>
          <Logo10X width={isCollapsed ? 44 : 59} height={isCollapsed ? 18 : 24} />
        </div>
        {!isCollapsed && (
          <div className={styles.logoText}>Автоматизированная система аналитики</div>
        )}
      </div>

      <nav className={clsx(styles.nav, isCollapsed && styles.navCollapsed)}>
        <div
          className={styles.collapseButton}
          style={{
            justifyContent: isCollapsed ? 'center' : 'flex-start',
          }}
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          <div style={{ transform: !isCollapsed ? 'rotate(180deg)' : 'rotate(0deg)' }}>
            <PrevIcon />
          </div>
          {!isCollapsed && <span>Свернуть меню</span>}
        </div>
        <div className={styles.navList}>
          {items.map(({ href, label, icon: Icon, requiresWorkspace, enabled }, index) => {
            const isActive = href ? isActiveRoute(href) : false;
            const key = href ? `${href}-${label}` : `item-${index}-${label}`;

            const handleClick = (e: React.MouseEvent) => {
              e.preventDefault();

              if (requiresWorkspace) {
                if (href) {
                  navigateToWorkspaceRoute(href, true);
                } else {
                  navigateToWorkspaceRoute('', true);
                }

                setIsCollapsed(true);
              } else if (href) {
                navigateToWorkspaceRoute(href, false);
                setIsCollapsed(true);
              }
            };

            const button = (
              <SidebarButton
                key={key}
                requiresWorkspace={requiresWorkspace}
                onClick={handleClick}
                href={href}
                label={label}
                Icon={Icon}
                isCollapsed={isCollapsed}
                isActive={isActive}
                isDisabled={!enabled}
              />
            );

            return isCollapsed ? (
              <InfoTooltip key={key} text={label} position="right">
                {button}
              </InfoTooltip>
            ) : (
              button
            );
          })}

          <PlanningGroup
            workspaceId={workspaceId}
            isCollapsed={isCollapsed}
            setIsCollapsed={setIsCollapsed}
            disabled={!isPageEnabled(ENABLED_PAGES.Planning, currentWorkspaceId)}
          />
        </div>
      </nav>
      <div className={clsx('overflow-hidden', styles.footer)}>
        <div
          className={clsx(
            styles.footerItemWrapper,
            isCollapsed ? 'justify-center' : 'justify-start',
          )}
        >
          <Link
            href={LINKS.FOUNDER_CH}
            target="_blank"
            className={clsx(styles.footerLink, styles.tgLink)}
          >
            <TgIcon />
            {!isCollapsed && (
              <div>
                <div className={styles.footerTitle}>Канал основателя</div>
                <div className={styles.footerDescription}>
                  Все меняется 1 днём на ВБ. То СПП 10%, следующий день резко 35%...
                </div>
              </div>
            )}
          </Link>
        </div>
        <div
          className={styles.footerItemWrapper}
          style={{
            justifyContent: isCollapsed ? 'center' : 'flex-start',
          }}
        >
          <Link
            href={LINKS.TECH_SUPPORT_CH}
            target="_blank"
            className={clsx(styles.footerLink, styles.chatLink)}
          >
            <ChatIcon />
            {!isCollapsed && (
              <div>
                <div className={styles.footerTitle}>Тех. Поддержка</div>
              </div>
            )}
          </Link>
        </div>
      </div>
    </aside>
  );
}

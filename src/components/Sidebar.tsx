'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { routes } from '@/routes/routes';
import { useParams, usePathname } from 'next/navigation';
import { useWorkspaceNavigation } from '@/hooks/useWorkspaceNavigation';
import { useAuth } from '@/contexts/AuthContext';
import PrevIcon from '../../public/images/icons/PrevIcon';
import Logo10X from '../../public/images/icons/Logo10X';
import ChecklistIcon from '../../public/images/icons/ChecklistIcon';
import RNPIcon from '../../public/images/icons/RNPIcon';
import UnitIcon from '../../public/images/icons/UnitIcon';
import PromotionsIcon from '../../public/images/icons/PromotionsIcon';
import OPIUIcon from '../../public/images/icons/OPIUIcon';
import FinReportSKUIcon from '../../public/images/icons/FinReportSKUIcon';
import JamIcon from '../../public/images/icons/JamIcon';
import StockIcon from '../../public/images/icons/StockIcon';
import TelegramReportIcon from '../../public/images/icons/TelegramReportIcon';
import PlanningIcon from '../../public/images/icons/PlanningIcon';
import ExternalCostsIcon from '../../public/images/icons/ExternalCostsIcon';
import TgIcon from '../../public/images/icons/TgIcon';
import ChatIcon from '../../public/images/icons/ChatIcon';
import styles from './Sidebar.module.scss';
import clsx from 'clsx';

export default function Sidebar() {
  const params = useParams();
  const pathname = usePathname();
  const { user } = useAuth();
  const urlId = params?.id as string;
  const userWorkspaceId = user?.workspaceIds?.[0];
  const workspaceId = urlId || (userWorkspaceId ? String(userWorkspaceId) : undefined);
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

  const getRoute = (routeFn: (id: string) => string) => {
    if (!workspaceId) return '';
    return routeFn(workspaceId);
  };

  const items = [
    { href: getRoute(routes.RNP), label: 'РНП', icon: RNPIcon, requiresWorkspace: true },
    { href: '', label: 'Чек-лист', icon: ChecklistIcon, requiresWorkspace: false },
    { href: '', label: 'Сводный чек-лист', icon: ChecklistIcon, requiresWorkspace: false },
    { href: getRoute(routes.UNIT), label: 'Unit', icon: UnitIcon, requiresWorkspace: true },
    { href: '', label: 'Раздачи', icon: PromotionsIcon, requiresWorkspace: false },
    { href: '', label: 'ОпиУ', icon: OPIUIcon, requiresWorkspace: false },
    { href: '', label: 'Фин отчет SKU', icon: FinReportSKUIcon, requiresWorkspace: false },
    { href: '', label: 'Джем', icon: JamIcon, requiresWorkspace: false },
    { href: '', label: 'Акции', icon: StockIcon, requiresWorkspace: false },
    { href: '', label: 'Отчет Telegram', icon: TelegramReportIcon, requiresWorkspace: false },
    { href: '', label: 'Планирование', icon: PlanningIcon, requiresWorkspace: false },
    { href: '', label: 'Внешние расходы', icon: ExternalCostsIcon, requiresWorkspace: false },
  ];

  return (
    <aside
      className={styles.sidebar}
      style={{ width: isCollapsed ? 60 : 280 }}
    >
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
          <div className={styles.logoText}>
            Автоматизированная система аналитики
          </div>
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
          {!isCollapsed && (
            <span>
              Свернуть меню
            </span>
          )}
        </div>
        <div className={styles.navList}>
          {items.map(({ href, label, icon: Icon, requiresWorkspace }, index) => {
          const isActive = isActiveRoute(href);
          const handleClick = (e: React.MouseEvent) => {
            e.preventDefault();
            if (requiresWorkspace) {
              if (href) {
                navigateToWorkspaceRoute(href, true);
              } else {
                navigateToWorkspaceRoute('', true);
              }
            } else if (href) {
              navigateToWorkspaceRoute(href, false);
            }
          };
          return (
            <div
              key={`${href}-${index}-${label}`}
              className={styles.navItemWrapper}
              style={{
                justifyContent: isCollapsed ? 'center' : 'flex-start',
              }}
            >
              {href || requiresWorkspace ? (
                <div
                  onClick={handleClick}
                  className={`${styles.navLink} ${isActive ? styles.active : ''}`}
                  role="link"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleClick(e as unknown as React.MouseEvent);
                    }
                  }}
                >
                  <div className={styles.iconWrapper}>
                    <Icon color={isActive ? '#000' : '#99A1B7'} />
                  </div>
                  {!isCollapsed && (
                    <span className={styles.navLabel}>
                      {label}
                    </span>
                  )}
                </div>
              ) : (
                <div className={`${styles.navLink} ${styles.disabled}`}>
                  <div className={styles.iconWrapper}>
                    <Icon color="#99A1B7" />
                  </div>
                  {!isCollapsed && (
                    <span className={styles.navLabel}>
                      {label}
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
        </div>
      </nav>
      <div className={styles.footer} style={{ overflow: 'hidden' }}>
        <div
          className={styles.footerItemWrapper}
          style={{
            justifyContent: isCollapsed ? 'center' : 'flex-start',
          }}
        >
          <Link href="" className={`${styles.footerLink} ${styles.tgLink}`}>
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
          <Link href="" className={`${styles.footerLink} ${styles.chatLink}`}>
            <ChatIcon />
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
      </div>
    </aside>
  );
}

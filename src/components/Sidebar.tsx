'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useWorkspaceNavigation } from '@/hooks/useWorkspaceNavigation';
import ChatIcon from '@/icons/ChatIcon';
import Logo10X from '@/icons/Logo10X';
import PrevIcon from '@/icons/PrevIcon';
import SettingsIcon from '@/icons/SettingsIcon';
import TgIcon from '@/icons/TgIcon';
import { useCanAccessFeatureFlagsAdmin, useSidebarNavigation } from '@/features/feature-flags';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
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

const ADMIN_HREF = '/admin/feature-flags';

export default function Sidebar() {
  const params = useParams();
  const pathname = usePathname();
  const { user } = useAuth();
  const urlId = params?.id as string;
  const userWorkspaceId = user?.workspaceIds?.[0];
  const workspaceId = urlId || (userWorkspaceId ? String(userWorkspaceId) : undefined);
  const [isCollapsed, setIsCollapsed] = useState(true);
  const { navigateToWorkspaceRoute } = useWorkspaceNavigation();
  const navItems = useSidebarNavigation(workspaceId);
  const canManageFlags = useCanAccessFeatureFlagsAdmin();
  const linkItems = navItems.filter((item) => item.type === 'link');
  const planningItem = navItems.find((item) => item.type === 'planning-group');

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

  const adminActive = pathname?.startsWith(ADMIN_HREF) ?? false;

  const handleAdminClick = (e: React.MouseEvent) => {
    e.preventDefault();
    navigateToWorkspaceRoute(ADMIN_HREF, false);
    setIsCollapsed(true);
  };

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
          {linkItems.map(({ href, label, icon: Icon, requiresWorkspace, enabled }, index) => {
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

          {planningItem && (
            <PlanningGroup
              workspaceId={workspaceId}
              isCollapsed={isCollapsed}
              setIsCollapsed={setIsCollapsed}
              disabled={!planningItem.enabled}
            />
          )}

          {canManageFlags && (
            <>
              {isCollapsed ? (
                <InfoTooltip text="Фича-флаги" position="right">
                  <SidebarButton
                    requiresWorkspace={false}
                    onClick={handleAdminClick}
                    href={ADMIN_HREF}
                    label="Фича-флаги"
                    Icon={SettingsIcon}
                    isCollapsed={isCollapsed}
                    isActive={adminActive}
                    isDisabled={false}
                  />
                </InfoTooltip>
              ) : (
                <SidebarButton
                  requiresWorkspace={false}
                  onClick={handleAdminClick}
                  href={ADMIN_HREF}
                  label="Фича-флаги"
                  Icon={SettingsIcon}
                  isCollapsed={isCollapsed}
                  isActive={adminActive}
                  isDisabled={false}
                />
              )}
            </>
          )}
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

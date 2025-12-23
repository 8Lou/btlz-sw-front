'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { routes } from '@/routes/routes';
import { useParams, usePathname } from 'next/navigation';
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

export default function Sidebar() {
  const params = useParams();
  const pathname = usePathname();
  const id = params?.id as string;
  const [isCollapsed, setIsCollapsed] = useState(true);

  useEffect(() => {
    const event = new CustomEvent('sidebarToggle', {
      detail: { isCollapsed },
    });
    window.dispatchEvent(event);
  }, [isCollapsed]);

  if (!id) {
    return null;
  }

  const isActiveRoute = (href: string) => {
    if (!href) return false;
    return pathname === href;
  };

  const items = [
    { href: routes.RNP(id), label: 'РНП', icon: RNPIcon },
    { href: routes.CHECKLIST(id), label: 'Чек-лист', icon: ChecklistIcon },
    { href: '', label: 'Сводный чек-лист', icon: ChecklistIcon },
    { href: routes.UNIT(id), label: 'Unit', icon: UnitIcon },
    { href: routes.PROMOTIONS(id), label: 'Раздачи', icon: PromotionsIcon },
    { href: '', label: 'ОпиУ', icon: OPIUIcon },
    { href: '', label: 'Фин отчет SKU', icon: FinReportSKUIcon },
    { href: '', label: 'Джем', icon: JamIcon },
    { href: '', label: 'Акции', icon: StockIcon },
    { href: '', label: 'Отчет Telegram', icon: TelegramReportIcon },
    { href: '', label: 'Планирование', icon: PlanningIcon },
    { href: routes.EXTERNAL_COSTS(id), label: 'Внешние расходы', icon: ExternalCostsIcon },
  ];

  const transitionConfig = {
    duration: 0.3,
    ease: [0.4, 0, 0.2, 1] as const,
  };

  const textEnterTransition = {
    duration: 0.2,
    delay: 0.1,
    ease: [0.4, 0, 0.2, 1] as const,
  };

  const textExitTransition = {
    duration: 0.15,
    delay: 0,
    ease: [0.4, 0, 0.2, 1] as const,
  };

  const footerExitTransition = {
    duration: 0.15,
    delay: 0.15,
    ease: [0.4, 0, 0.2, 1] as const,
  };

  const iconsCenterTransition = {
    duration: 0.2,
    delay: 0.5,
    ease: [0.4, 0, 0.2, 1] as const,
  };

  const logoSizeTransition = {
    duration: 0.2,
    delay: 0.65,
    ease: [0.4, 0, 0.2, 1] as const,
  };

  const footerEnterTransition = {
    duration: 0.2,
    delay: 0.3,
    ease: [0.4, 0, 0.2, 1] as const,
  };

  const getSidebarTransition = (isClosing: boolean) => ({
    duration: 0.3,
    delay: isClosing ? 0.2 : 0,
    ease: [0.4, 0, 0.2, 1] as const,
  });

  return (
    <motion.aside
      layout
      animate={{ width: isCollapsed ? 68 : 280 }}
      transition={getSidebarTransition(isCollapsed)}
      className={styles.sidebar}
    >
      <motion.div
        layout
        className={styles.logoContainer}
        animate={{
          justifyContent: isCollapsed ? 'center' : 'flex-start',
          paddingLeft: isCollapsed ? 12 : 12,
          paddingRight: isCollapsed ? 12 : 12,
        }}
        transition={isCollapsed ? iconsCenterTransition : transitionConfig}
      >
        <motion.div
          layout
          animate={{
            width: isCollapsed ? 44 : 59,
            height: isCollapsed ? 18 : 24,
          }}
          transition={isCollapsed ? logoSizeTransition : transitionConfig}
        >
          <Logo10X width={isCollapsed ? 44 : 59} height={isCollapsed ? 18 : 24} />
        </motion.div>
        <AnimatePresence initial={false}>
          {!isCollapsed && (
            <motion.div
              key="logo-text"
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              transition={isCollapsed ? textExitTransition : textEnterTransition}
              className={styles.logoText}
            >
              Автоматизированная система аналитики
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <nav className={styles.nav}>
        <div className={styles.navList}>
          <motion.div
            layout
            className={styles.collapseButton}
            animate={{
              justifyContent: isCollapsed ? 'center' : 'flex-start',
            }}
            transition={isCollapsed ? iconsCenterTransition : transitionConfig}
            onClick={() => setIsCollapsed(!isCollapsed)}
          >
            <motion.div
              animate={{ rotate: !isCollapsed ? 180 : 0 }}
              transition={transitionConfig}
            >
              <PrevIcon />
            </motion.div>
            <AnimatePresence initial={false}>
              {!isCollapsed && (
                <motion.span
                  key="collapse-text"
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={isCollapsed ? textExitTransition : textEnterTransition}
                >
                  Свернуть меню
                </motion.span>
              )}
            </AnimatePresence>
          </motion.div>
          {items.map(({ href, label, icon: Icon }, index) => {
          const isActive = isActiveRoute(href);
          return (
            <motion.div
              key={`${href}-${index}-${label}`}
              layout
              className={styles.navItemWrapper}
              animate={{
                justifyContent: isCollapsed ? 'center' : 'flex-start',
              }}
              transition={isCollapsed ? iconsCenterTransition : transitionConfig}
            >
              <Link
                href={href}
                className={`${styles.navLink} ${isActive ? styles.active : ''}`}
              >
                <div className={styles.iconWrapper}>
                  <Icon color={isActive ? '#000' : '#99A1B7'} />
                </div>
                <AnimatePresence initial={false}>
                  {!isCollapsed && (
                    <motion.span
                      key={`nav-${label}`}
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={isCollapsed ? textExitTransition : textEnterTransition}
                      className={styles.navLabel}
                    >
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>
            </motion.div>
          );
        })}
        </div>
      </nav>
      <motion.div
        className={styles.footer}
        animate={{
          opacity: isCollapsed ? 0 : 1,
          height: isCollapsed ? 0 : 'auto',
        }}
        transition={isCollapsed ? footerExitTransition : footerEnterTransition}
        style={{ overflow: 'hidden' }}
      >
        <motion.div
          layout
          className={styles.footerItemWrapper}
          animate={{
            justifyContent: isCollapsed ? 'center' : 'flex-start',
          }}
          transition={isCollapsed ? iconsCenterTransition : transitionConfig}
        >
          <Link href="" className={`${styles.footerLink} ${styles.tgLink}`}>
            <TgIcon />
            <AnimatePresence initial={false}>
              {!isCollapsed && (
                <motion.div
                  key="tg-channel"
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={isCollapsed ? textExitTransition : textEnterTransition}
                >
                  <div className={styles.footerTitle}>Канал основателя</div>
                  <div className={styles.footerDescription}>
                    Все меняется 1 днём на ВБ. То СПП 10%, следующий день резко 35%...
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Link>
        </motion.div>
        <motion.div
          layout
          className={styles.footerItemWrapper}
          animate={{
            justifyContent: isCollapsed ? 'center' : 'flex-start',
          }}
          transition={isCollapsed ? iconsCenterTransition : transitionConfig}
        >
          <Link href="" className={`${styles.footerLink} ${styles.chatLink}`}>
            <ChatIcon />
            <AnimatePresence initial={false}>
              {!isCollapsed && (
                <motion.div
                  key="chat-channel"
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={isCollapsed ? textExitTransition : textEnterTransition}
                >
                  <div className={styles.footerTitle}>Канал основателя</div>
                  <div className={styles.footerDescription}>
                    Все меняется 1 днём на ВБ. То СПП 10%, следующий день резко 35%...
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Link>
        </motion.div>
      </motion.div>
    </motion.aside>
  );
}

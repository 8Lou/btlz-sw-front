'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { routes } from '@/routes/routes';
import { useAuth } from '@/contexts/AuthContext';
import { useEffect, useRef, useState } from 'react';
import Button from '@/shared/ui/button/Button';
import { logout } from '@/api/api';
import { ResponseMessage } from '@/shared/types/types';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { motion } from 'framer-motion';
import SupportIcon from '@/public/images/icons/SupportIcon';
import TariffIcon from '@/public/images/icons/TariffIcon';
import MyTokensIcon from '@/public/images/icons/MyTokensIcon';
import MyProfileIcon from '@/public/images/icons/MyProfileIcon';
import { ToastType } from '@/contexts/ToastContext/types';
import GearSixIcon from '@/public/images/icons/GearSixIcon';
import styles from './Header.module.scss';
import UsersIcon from '@/public/images/icons/UsersIcon';

const getInitials = (name: string) => {
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuth, setLogout, user } = useAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { showToast } = useToast();
  const workspaceId = String(user?.workspaceIds?.[0]);

  const handleLogout = () => {
    logout<ResponseMessage>()
      .then((response) => {
        setLogout();
        showToast(response?.message, ToastType.Access);
        router.push(routes.LOGIN);
      })
      .catch((error) => console.error(error));
    setIsDropdownOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setIsDropdownOpen(false);
  }, [pathname]);

  const dropdownTabs = [
    { name: 'Мои токены', href: '', icon: MyTokensIcon, dateEnd: '20.09.2025' },
    { name: 'Мой профиль', href: routes.SPACE_SETTINGS(workspaceId), icon: MyProfileIcon },
    { name: 'Пользователи и роли', href: '', icon: UsersIcon },
  ];

  return (
    <>
      <motion.header
        className={styles.header}
        initial={false}
        transition={{ type: 'spring', stiffness: 200, damping: 30 }}
      >
        <div className={styles.container}>
          <SupportIcon className={styles.supportIcon} />
          <Link href={routes.SPACE_SETTINGS(workspaceId)}>
            <GearSixIcon />
          </Link>
          <div className={styles.authContainer}>
            {isAuth && (
              <>
                <div className={styles.dropdownContainer} ref={dropdownRef}>
                  <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className={styles.avatarButton}
                  >
                    <div className={styles.avatar}>
                      {getInitials(user?.name || 'User')}
                    </div>
                  </button>
                  {isDropdownOpen && (
                    <div className={styles.dropdown}>
                      <div className={styles.userInfo}>
                        <div className={styles.userAvatar}>
                          {getInitials(user?.name || 'User')}
                        </div>
                        <div className={styles.userDetails}>
                          <div className={styles.adminBadge}>
                            Администратор
                          </div>
                          <p className={styles.userName}>
                            {user?.name}
                          </p>
                          <p className={styles.userEmail}>{user?.email}</p>
                        </div>
                      </div>

                      <div className={styles.tariffSection}>
                        <TariffIcon />
                        <div className={styles.tariffInfo}>
                          <div className={styles.tariffName}>
                            <div>Тариф</div>
                            <div>Профессиональный</div>
                          </div>
                          <div className={styles.tariffDate}>
                            до 20.09.2025
                            <span className={styles.tariffDateWarning}>(5 дней)</span>
                          </div>
                        </div>
                      </div>

                      <div className={styles.dropdownTabs}>
                        {dropdownTabs.map((tab) => (
                          <Link
                            key={tab.name}
                            href={tab.href}
                            className={styles.dropdownTab}
                            onClick={() => setIsDropdownOpen(false)}
                          >
                            {tab.icon && <tab.icon />}
                            <div className={styles.dropdownTabContent}>
                              <div className={styles.dropdownTabName}>
                                <div>{tab.name}</div>
                              </div>
                              {tab.dateEnd && (
                                <div className={styles.dropdownTabDate}>
                                  до {tab.dateEnd}
                                </div>
                              )}
                            </div>
                          </Link>
                        ))}
                      </div>

                      <div className={styles.logoutSection}>
                        <Button
                          onClick={handleLogout}
                          variant="outline"
                          size="md"
                        >
                          Выйти
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </motion.header>
    </>
  );
}

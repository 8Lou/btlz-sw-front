'use client';
import React, { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import Header from './Header';
import Sidebar from './Sidebar';

const authRoutes = ['/login', '/register', '/forgot-password', '/verify-email', '/welcome'];

interface ConditionalLayoutProps {
  children: ReactNode;
  showHeader?: boolean;
  showSidebar?: boolean;
}

export default function ConditionalLayout({
  children,
  showHeader = true,
  showSidebar = true,
}: ConditionalLayoutProps) {
  const pathname = usePathname();
  const shouldHideHeader = authRoutes.some((route) => pathname?.startsWith(route));
  const finalShowHeader = showHeader && !shouldHideHeader;
  const finalShowSidebar = showSidebar && !shouldHideHeader;

  return (
    <div className="flex min-h-screen">
      {finalShowSidebar && <Sidebar />}
      {finalShowHeader && <Header />}
      <motion.div
        className="flex-1 min-w-0 overflow-hidden"
        transition={{
          duration: 0.3,
          ease: 'easeInOut',
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}

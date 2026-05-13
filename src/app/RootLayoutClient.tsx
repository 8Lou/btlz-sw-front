'use client';

import ConditionalLayout from '@/components/ConditionalLayout';
import YandexMetrika from '@/components/YandexMetrika';
import { AuthProvider } from '@/contexts/AuthContext';
import { WorkspaceProvider } from '@/contexts/WorkspaceContext';
import { useThemeStore } from '@/shared/lib/themeStore';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import clsx from 'clsx';
import { Inter, Roboto } from 'next/font/google';
import { useState } from 'react';
import 'react-loading-skeleton/dist/skeleton.css';
import { ToastProvider } from '../contexts/ToastContext/ToastContext';
import './globals.scss';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin', 'cyrillic'],
  display: 'swap',
});

const roboto = Roboto({
  variable: '--font-roboto',
  subsets: ['latin', 'cyrillic'],
  display: 'swap',
});

export default function RootLayoutClient({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [queryClient] = useState(() => new QueryClient());
  const { variant } = useThemeStore();

  const showHeader = true;
  const showSidebar = true;

  return (
    <html data-theme={variant} lang="ru" suppressHydrationWarning={true}>
      <head>
        <meta name="google" content="notranslate" />
        <meta name="robots" content="noindex, nofollow" />
        <title>10X</title>
      </head>
      <body
        className={clsx(inter.variable, roboto.variable, 'antialiased')}
        suppressHydrationWarning={true}
      >
        <YandexMetrika />
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <ToastProvider>
              <WorkspaceProvider>
                <ConditionalLayout showHeader={showHeader} showSidebar={showSidebar}>
                  {children}
                </ConditionalLayout>
              </WorkspaceProvider>
            </ToastProvider>
          </AuthProvider>
        </QueryClientProvider>
      </body>
    </html>
  );
}

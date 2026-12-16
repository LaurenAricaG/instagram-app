import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { AuthProvider } from '@/features/auth/AuthContext';
import { NotificationsProvider } from '@/features/notifications/NotificationsContext';
import { NotificationToast } from '@/features/notifications/components/NotificationToast';
import './globals.css';

export const metadata: Metadata = {
  title: 'Instagram Practice — NestJS + Next.js',
  description:
    'Proyecto práctico para aprender NestJS, Next.js, Tailwind CSS, Supabase y flujo Git/GitHub.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className="antialiased">
        <AuthProvider>
          <NotificationsProvider>
            <AppShell>{children}</AppShell>
            <NotificationToast />
          </NotificationsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

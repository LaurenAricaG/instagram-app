'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { MobileBottomNav } from './MobileBottomNav';
import { MobileHeader } from './MobileHeader';
import { Sidebar } from './Sidebar';

const AUTH_ROUTES = new Set(['/login', '/register']);

interface AppShellProps {
  children: ReactNode;
}

/**
 * Estructura base tipo Instagram: Sidebar (desktop) + Header/BottomNav (móvil).
 * En /login y /register oculta las barras para mostrar las pantallas centradas.
 */
export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();

  if (AUTH_ROUTES.has(pathname)) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex bg-ig-primary text-ig-text">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <MobileHeader />
        <main className="flex-1 pb-20 md:pb-10 px-4 sm:px-6 py-6 max-w-3xl w-full mx-auto">
          {children}
        </main>
        <MobileBottomNav />
      </div>
    </div>
  );
}

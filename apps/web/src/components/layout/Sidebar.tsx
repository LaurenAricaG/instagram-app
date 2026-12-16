'use client';

import { usePathname } from 'next/navigation';
import { InstagramWordmark } from '@/components/ui/InstagramWordmark';
import { NavItem } from '@/components/ui/NavItem';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { AccountMenu } from '@/features/auth/components/AccountMenu';
import { useNotifications } from '@/features/notifications/NotificationsContext';
import { APP_NAV_ITEMS, isNavItemActive } from './nav-items';

/**
 * Barra lateral izquierda para pantallas medianas y grandes.
 */
export function Sidebar() {
  const pathname = usePathname();
  const { unreadCount } = useNotifications();

  return (
    <aside className="hidden md:flex md:flex-col md:justify-between md:w-60 lg:w-64 shrink-0 border-r border-ig-border bg-ig-primary px-3 py-6 sticky top-0 h-screen">
      <div>
        <div className="px-3 mb-7">
          <InstagramWordmark />
        </div>

        <nav aria-label="Navegación principal" className="flex flex-col gap-1">
          {APP_NAV_ITEMS.map((item) => (
            <NavItem
              key={item.id}
              label={item.label}
              href={item.href}
              icon={item.icon}
              active={isNavItemActive(pathname, item)}
              badgeCount={
                item.id === 'notifications' ? unreadCount : undefined
              }
            />
          ))}
        </nav>
      </div>

      <div className="pt-4 border-t border-ig-border space-y-3">
        <AccountMenu />
        <ThemeToggle />
      </div>
    </aside>
  );
}

import { NavItem } from '@/components/ui/NavItem';
import { APP_NAV_ITEMS } from './nav-items';

/**
 * Barra inferior móvil que reutiliza NavItem en modo compacto.
 */
export function MobileBottomNav() {
  const mobileItems = APP_NAV_ITEMS.filter((item) => item.mobileVisible);

  return (
    <nav
      aria-label="Navegación móvil"
      className="md:hidden fixed bottom-0 inset-x-0 z-20 h-14 border-t border-ig-border bg-ig-primary flex items-center justify-around px-2"
    >
      {mobileItems.map((item) => (
        <NavItem
          key={item.id}
          label={item.label}
          href={item.href}
          icon={item.icon}
          active={item.id === 'home'}
          compact
        />
      ))}
    </nav>
  );
}

import {
  Compass,
  Heart,
  Home,
  PlusSquare,
  Search,
  Users,
  type LucideIcon,
} from 'lucide-react';

export interface AppNavItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  mobileVisible?: boolean;
}

/**
 * Fuente única de verdad para la navegación de Instagram (desktop y móvil).
 */
export const APP_NAV_ITEMS: AppNavItem[] = [
  { id: 'home', label: 'Inicio', href: '/', icon: Home, mobileVisible: true },
  {
    id: 'users',
    label: 'Usuarios',
    href: '/users',
    icon: Users,
    mobileVisible: true,
  },
  {
    id: 'search',
    label: 'Buscar',
    href: '/users?focus=search',
    icon: Search,
    mobileVisible: true,
  },
  {
    id: 'explore',
    label: 'Explorar',
    href: '/?tab=explore',
    icon: Compass,
    mobileVisible: false,
  },
  {
    id: 'create',
    label: 'Crear',
    href: '/?tab=create',
    icon: PlusSquare,
    mobileVisible: true,
  },
  {
    id: 'notifications',
    label: 'Notificaciones',
    href: '/?tab=notifications',
    icon: Heart,
    mobileVisible: false,
  },
];

export function isNavItemActive(pathname: string, item: AppNavItem): boolean {
  if (item.id === 'home') {
    return pathname === '/';
  }
  if (item.id === 'users') {
    return pathname === '/users' || pathname.startsWith('/u/');
  }
  return pathname === item.href;
}

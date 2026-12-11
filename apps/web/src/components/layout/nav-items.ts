import {
  Compass,
  Heart,
  Home,
  PlusSquare,
  Search,
  User,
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
  { id: 'search', label: 'Buscar', href: '/?tab=search', icon: Search, mobileVisible: true },
  { id: 'explore', label: 'Explorar', href: '/?tab=explore', icon: Compass, mobileVisible: true },
  { id: 'create', label: 'Crear', href: '/?tab=create', icon: PlusSquare, mobileVisible: true },
  { id: 'notifications', label: 'Notificaciones', href: '/?tab=notifications', icon: Heart, mobileVisible: false },
  { id: 'profile', label: 'Perfil', href: '/?tab=profile', icon: User, mobileVisible: true },
];

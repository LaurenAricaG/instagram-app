import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';

interface NavItemProps {
  label: string;
  href: string;
  icon: LucideIcon;
  active?: boolean;
  compact?: boolean;
}

/**
 * Ítem de navegación único reutilizado en Sidebar (desktop) y MobileBottomNav.
 */
export function NavItem({
  label,
  href,
  icon: Icon,
  active = false,
  compact = false,
}: NavItemProps) {
  if (compact) {
    return (
      <Link
        href={href}
        aria-label={label}
        className={`flex items-center justify-center p-2.5 rounded-lg transition-colors hover:bg-ig-hover ${
          active ? 'text-ig-text' : 'text-ig-muted'
        }`}
      >
        <Icon className="h-6 w-6" strokeWidth={active ? 2.4 : 1.8} />
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className={`flex items-center gap-4 px-3 py-3 rounded-lg transition-colors hover:bg-ig-hover ${
        active ? 'font-bold text-ig-text' : 'font-normal text-ig-text'
      }`}
    >
      <Icon className="h-6 w-6 shrink-0" strokeWidth={active ? 2.4 : 1.8} />
      <span className="text-[15px] leading-none">{label}</span>
    </Link>
  );
}

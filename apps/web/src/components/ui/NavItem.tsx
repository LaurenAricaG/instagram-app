import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';

interface NavItemProps {
  label: string;
  href: string;
  icon: LucideIcon;
  active?: boolean;
  compact?: boolean;
  badgeCount?: number;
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
  badgeCount,
}: NavItemProps) {
  const showBadge = typeof badgeCount === 'number' && badgeCount > 0;
  const badgeText = badgeCount && badgeCount > 99 ? '99+' : String(badgeCount);

  if (compact) {
    return (
      <Link
        href={href}
        aria-label={label}
        className={`relative flex items-center justify-center p-2.5 rounded-lg transition-colors hover:bg-ig-hover ${
          active ? 'text-ig-text' : 'text-ig-muted'
        }`}
      >
        <Icon className="h-6 w-6" strokeWidth={active ? 2.4 : 1.8} />
        {showBadge && (
          <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-ig-like text-white text-[10px] font-bold flex items-center justify-center leading-none">
            {badgeText}
          </span>
        )}
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className={`flex items-center justify-between gap-3 px-3 py-3 rounded-lg transition-colors hover:bg-ig-hover ${
        active ? 'font-bold text-ig-text' : 'font-normal text-ig-text'
      }`}
    >
      <span className="flex items-center gap-4 min-w-0">
        <Icon className="h-6 w-6 shrink-0" strokeWidth={active ? 2.4 : 1.8} />
        <span className="text-[15px] leading-none truncate">{label}</span>
      </span>

      {showBadge && (
        <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-ig-like text-white text-[11px] font-bold flex items-center justify-center leading-none">
          {badgeText}
        </span>
      )}
    </Link>
  );
}

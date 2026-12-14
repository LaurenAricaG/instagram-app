import { InstagramWordmark } from '@/components/ui/InstagramWordmark';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { AccountMenu } from '@/features/auth/components/AccountMenu';

/**
 * Header superior visible únicamente en dispositivos móviles.
 */
export function MobileHeader() {
  return (
    <header className="md:hidden sticky top-0 z-20 flex items-center justify-between px-4 h-14 border-b border-ig-border bg-ig-primary">
      <InstagramWordmark />
      <div className="flex items-center gap-1.5">
        <AccountMenu compact />
        <ThemeToggle compact />
      </div>
    </header>
  );
}

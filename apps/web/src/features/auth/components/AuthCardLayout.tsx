import Link from 'next/link';
import type { ReactNode } from 'react';
import { Card } from '@/components/ui/Card';
import { InstagramWordmark } from '@/components/ui/InstagramWordmark';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

interface AuthCardLayoutProps {
  subtitle: string;
  footerText: string;
  footerLinkLabel: string;
  footerLinkHref: string;
  children: ReactNode;
}

/**
 * Plantilla centrada estilo Instagram compartida entre /login y /register.
 */
export function AuthCardLayout({
  subtitle,
  footerText,
  footerLinkLabel,
  footerLinkHref,
  children,
}: AuthCardLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8 bg-ig-secondary">
      <div className="w-full max-w-[380px] space-y-3">
        <Card className="p-7 sm:p-8 space-y-6">
          <div className="flex flex-col items-center text-center space-y-2">
            <InstagramWordmark />
            <p className="text-sm text-ig-muted leading-snug">{subtitle}</p>
          </div>

          {children}
        </Card>

        <Card className="p-4 text-center text-sm text-ig-text">
          <span>{footerText} </span>
          <Link
            href={footerLinkHref}
            className="font-semibold text-ig-accent hover:text-ig-accent-hover transition-colors"
          >
            {footerLinkLabel}
          </Link>
        </Card>

        <div className="flex items-center justify-between px-1 pt-1">
          <Link
            href="/"
            className="text-xs text-ig-muted hover:text-ig-text transition-colors"
          >
            ← Volver al inicio
          </Link>
          <ThemeToggle compact />
        </div>
      </div>
    </div>
  );
}

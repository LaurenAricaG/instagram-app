'use client';

import Link from 'next/link';
import { LogIn, LogOut } from 'lucide-react';
import { ActionButton } from '@/components/ui/ActionButton';
import { Avatar } from '@/components/ui/Avatar';
import { Spinner } from '@/components/ui/Spinner';
import { useAuth } from '../AuthContext';

interface AccountMenuProps {
  compact?: boolean;
}

/**
 * Widget único de sesión reutilizado en Sidebar (desktop) y MobileHeader (móvil).
 */
export function AccountMenu({ compact = false }: AccountMenuProps) {
  const { user, loading, logout } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-1.5">
        <Spinner size="sm" label="Verificando sesión..." />
      </div>
    );
  }

  if (user) {
    if (compact) {
      return (
        <div className="flex items-center gap-2">
          <Link href={`/u/${user.username}`} aria-label={`Perfil @${user.username}`}>
            <Avatar
              username={user.username}
              src={user.avatarUrl ?? undefined}
              size="sm"
              hasStory
            />
          </Link>
          <ActionButton
            variant="ghost"
            size="sm"
            onClick={logout}
            aria-label="Cerrar sesión"
            className="px-2 py-1.5"
          >
            <LogOut className="h-4 w-4" />
          </ActionButton>
        </div>
      );
    }

    return (
      <div className="space-y-2.5">
        <Link
          href={`/u/${user.username}`}
          className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-ig-hover transition-colors"
        >
          <Avatar
            username={user.username}
            src={user.avatarUrl ?? undefined}
            size="sm"
            hasStory
          />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-ig-text truncate">
              @{user.username}
            </p>
            <p className="text-[11px] text-ig-muted truncate">{user.fullName}</p>
          </div>
        </Link>

        <ActionButton
          variant="secondary"
          size="sm"
          onClick={logout}
          className="w-full justify-start"
        >
          <LogOut className="h-4 w-4" />
          Cerrar sesión
        </ActionButton>
      </div>
    );
  }

  if (compact) {
    return (
      <Link
        href="/login"
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-ig-accent hover:bg-ig-accent-hover text-white transition-colors"
      >
        <LogIn className="h-3.5 w-3.5" />
        Entrar
      </Link>
    );
  }

  return (
    <div className="space-y-2">
      <Link
        href="/login"
        className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg bg-ig-accent hover:bg-ig-accent-hover text-white transition-colors"
      >
        <LogIn className="h-3.5 w-3.5" />
        Entrar
      </Link>
      <Link
        href="/register"
        className="w-full inline-flex items-center justify-center px-3 py-1.5 text-xs font-semibold rounded-lg border border-ig-border bg-ig-hover hover:bg-ig-border text-ig-text transition-colors"
      >
        Crear cuenta
      </Link>
    </div>
  );
}

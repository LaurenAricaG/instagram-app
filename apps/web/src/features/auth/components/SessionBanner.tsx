'use client';

import Link from 'next/link';
import { LogIn, ShieldCheck, UserPlus } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/ui/Spinner';
import { useAuth } from '../AuthContext';

/**
 * Banner en el inicio mostrando el estado actual de sesión JWT.
 */
export function SessionBanner() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <Card className="p-4 flex items-center justify-center">
        <Spinner size="sm" label="Cargando sesión..." />
      </Card>
    );
  }

  if (user) {
    return (
      <Card className="p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar
            username={user.username}
            src={user.avatarUrl ?? undefined}
            size="md"
            hasStory
          />
          <div className="min-w-0">
            <p className="text-sm font-bold text-ig-text truncate flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-ig-accent shrink-0" />
              Sesión activa como @{user.username}
            </p>
            <p className="text-xs text-ig-muted truncate">
              JWT verificado con NestJS · Puedes editar tu perfil y probar rutas
              protegidas.
            </p>
          </div>
        </div>

        <Link
          href={`/u/${user.username}`}
          className="inline-flex items-center px-3.5 py-2 text-xs font-semibold rounded-lg bg-ig-hover hover:bg-ig-border border border-ig-border text-ig-text transition-colors"
        >
          Ver mi perfil
        </Link>
      </Card>
    );
  }

  return (
    <Card className="p-5 flex flex-wrap items-center justify-between gap-4">
      <div className="space-y-1">
        <h2 className="text-sm font-bold text-ig-text">
          Fase 2: Autenticación JWT lista
        </h2>
        <p className="text-xs text-ig-muted">
          Crea una cuenta con contraseña encriptada (bcryptjs) o inicia sesión
          para probar los endpoints protegidos.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-ig-accent hover:bg-ig-accent-hover text-white transition-colors"
        >
          <LogIn className="h-3.5 w-3.5" />
          Iniciar sesión
        </Link>
        <Link
          href="/register"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-ig-border bg-ig-hover hover:bg-ig-border text-ig-text transition-colors"
        >
          <UserPlus className="h-3.5 w-3.5" />
          Registrarse
        </Link>
      </div>
    </Card>
  );
}

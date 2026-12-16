'use client';

import Link from 'next/link';
import { LogIn, UserPlus } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { useAuth } from '../AuthContext';

/**
 * Invitación compacta en el inicio para visitantes no autenticados.
 * Cuando ya hay sesión activa, devuelve null para mantener el Feed limpio.
 */
export function SessionBanner() {
  const { user, loading } = useAuth();

  if (loading || user) {
    return null;
  }

  return (
    <Card className="p-5 flex flex-wrap items-center justify-between gap-4">
      <div className="space-y-1">
        <h2 className="text-sm font-bold text-ig-text">
          Inicia sesión o regístrate
        </h2>
        <p className="text-xs text-ig-muted">
          Crea una cuenta o inicia sesión para publicar fotos, dar Me gusta,
          comentar y recibir notificaciones en vivo.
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

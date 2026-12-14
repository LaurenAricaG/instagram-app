'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/ui/Spinner';
import { useAuth } from '../AuthContext';

/**
 * Guard reutilizable en cliente para páginas privadas futuras (ej: /create).
 */
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [loading, isAuthenticated, router]);

  if (loading || !isAuthenticated) {
    return (
      <Card className="py-14 flex items-center justify-center">
        <Spinner size="md" label="Verificando sesión..." />
      </Card>
    );
  }

  return <>{children}</>;
}

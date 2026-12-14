'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Grid3X3, UserX } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Spinner } from '@/components/ui/Spinner';
import { useAuth } from '@/features/auth/AuthContext';
import { getErrorMessages } from '@/lib/api';
import { ProfileHeader } from '@/features/users/components/ProfileHeader';
import { UserFormModal } from '@/features/users/components/UserFormModal';
import type { UserProfile } from '@/features/users/types';
import { getUserByUsername } from '@/features/users/users.api';

export default function UserProfilePage() {
  const params = useParams<{ username: string }>();
  const router = useRouter();
  const { user: currentUser, refreshUser } = useAuth();
  const username = params?.username ?? '';

  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);

  const loadProfile = useCallback(async () => {
    if (!username) return;

    setLoading(true);
    setError(null);
    try {
      const profile = await getUserByUsername(username);
      setUser(profile);
    } catch (err) {
      setUser(null);
      setError(getErrorMessages(err, 'No se pudo cargar el perfil').join('. '));
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const handleSaved = (saved: UserProfile) => {
    setUser(saved);
    void refreshUser();
    if (saved.username !== username.toLowerCase()) {
      router.replace(`/u/${saved.username}`);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <Link
          href="/users"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ig-muted hover:text-ig-text transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver al directorio
        </Link>
      </div>

      {loading ? (
        <Card className="py-14 flex items-center justify-center">
          <Spinner size="md" label="Cargando perfil..." />
        </Card>
      ) : error || !user ? (
        <EmptyState
          icon={UserX}
          title="Perfil no encontrado"
          description={
            error ?? `No pudimos encontrar la cuenta @${username}.`
          }
          action={
            <Link
              href="/users"
              className="inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-lg bg-ig-accent hover:bg-ig-accent-hover text-white transition-colors"
            >
              Ir a Usuarios
            </Link>
          }
        />
      ) : (
        <>
          <ProfileHeader
            user={user}
            canEdit={currentUser?.id === user.id}
            onEdit={() => setEditOpen(true)}
          />

          <div className="border-t border-ig-border pt-4">
            <div className="flex items-center justify-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ig-text mb-4">
              <Grid3X3 className="h-3.5 w-3.5" />
              Publicaciones
            </div>

            <EmptyState
              icon={Grid3X3}
              title="Aún no hay publicaciones"
              description="En la Fase 3 construiremos PostsModule en NestJS para subir imágenes y mostrarlas aquí en formato grid 3×3."
            />
          </div>

          <UserFormModal
            open={editOpen}
            onClose={() => setEditOpen(false)}
            user={user}
            onSaved={handleSaved}
          />
        </>
      )}
    </div>
  );
}

'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, User, UserPlus, Users } from 'lucide-react';
import { ActionButton } from '@/components/ui/ActionButton';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Spinner } from '@/components/ui/Spinner';
import { TextInput } from '@/components/ui/TextInput';
import { useAuth } from '@/features/auth/AuthContext';
import { getErrorMessages } from '@/lib/api';
import { deleteUser, getUsers } from '../users.api';
import type { UserProfile } from '../types';
import { UserFormModal } from './UserFormModal';
import { UserRow } from './UserRow';

/**
 * Directorio interactivo de usuarios conectado a /api/users.
 * Respeta la regla de propiedad del backend: solo puedes editar o eliminar tu propia cuenta.
 */
export function UsersDirectory() {
  const { user: currentUser, logout, refreshUser } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);

  const loadUsers = useCallback(async (query: string) => {
    setLoading(true);
    setError(null);

    try {
      const list = await getUsers(query);
      setUsers(list);
    } catch (err) {
      setUsers([]);
      setError(
        getErrorMessages(
          err,
          'No se pudo cargar la lista de usuarios desde NestJS',
        ).join('. '),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadUsers(search);
    }, 250);

    return () => clearTimeout(timer);
  }, [search, loadUsers]);

  const handleOpenEdit = (user: UserProfile) => {
    setEditingUser(user);
    setModalOpen(true);
  };

  const handleDelete = async (user: UserProfile) => {
    setDeletingId(user.id);
    try {
      await deleteUser(user.id);
      setUsers((prev) => prev.filter((item) => item.id !== user.id));
      if (currentUser?.id === user.id) {
        logout();
      }
    } catch (err) {
      setError(
        getErrorMessages(err, 'No se pudo eliminar el usuario').join('. '),
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleSaved = () => {
    void loadUsers(search);
    void refreshUser();
  };

  return (
    <div className="space-y-5">
      <Card className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-base font-bold text-ig-text">
              Directorio de Usuarios
            </h1>
            <p className="text-xs text-ig-muted mt-0.5">
              Solo el dueño de la cuenta (verificado con JWT) puede editarla o
              eliminarla.
            </p>
          </div>

          {currentUser ? (
            <Link
              href={`/u/${currentUser.username}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-ig-hover hover:bg-ig-border border border-ig-border text-ig-text transition-colors"
            >
              <User className="h-3.5 w-3.5" />
              Mi perfil (@{currentUser.username})
            </Link>
          ) : (
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-ig-accent hover:bg-ig-accent-hover text-white transition-colors"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Registrar cuenta
            </Link>
          )}
        </div>

        <div className="relative">
          <Search className="h-4 w-4 text-ig-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <TextInput
            aria-label="Buscar usuarios"
            placeholder="Buscar por @username o nombre..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </Card>

      {loading ? (
        <Card className="py-12 flex items-center justify-center">
          <Spinner size="md" label="Cargando usuarios..." />
        </Card>
      ) : error ? (
        <EmptyState
          icon={Users}
          title="No se pudo cargar el directorio"
          description={`${error}. Verifica que NestJS esté corriendo y conectado a Supabase.`}
          action={
            <ActionButton
              variant="secondary"
              size="sm"
              onClick={() => void loadUsers(search)}
            >
              Reintentar
            </ActionButton>
          }
        />
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title={
            search.trim()
              ? 'Sin resultados para tu búsqueda'
              : 'Aún no hay usuarios registrados'
          }
          description={
            search.trim()
              ? `No encontramos cuentas que coincidan con "${search.trim()}".`
              : 'Registra tu primera cuenta para probar AuthModule + UsersModule.'
          }
          action={
            !search.trim() ? (
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-ig-accent hover:bg-ig-accent-hover text-white transition-colors"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Crear primera cuenta
              </Link>
            ) : undefined
          }
        />
      ) : (
        <Card className="divide-y divide-ig-border overflow-hidden">
          {users.map((user) => (
            <UserRow
              key={user.id}
              user={user}
              canManage={currentUser?.id === user.id}
              onEdit={handleOpenEdit}
              onDelete={handleDelete}
              deleting={deletingId === user.id}
            />
          ))}
        </Card>
      )}

      <UserFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        user={editingUser}
        onSaved={handleSaved}
      />
    </div>
  );
}

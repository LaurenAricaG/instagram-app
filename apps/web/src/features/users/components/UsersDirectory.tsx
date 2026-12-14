'use client';

import { useCallback, useEffect, useState } from 'react';
import { Search, UserPlus, Users } from 'lucide-react';
import { ActionButton } from '@/components/ui/ActionButton';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Spinner } from '@/components/ui/Spinner';
import { TextInput } from '@/components/ui/TextInput';
import { ApiError } from '@/lib/api';
import { deleteUser, getUsers } from '../users.api';
import type { UserProfile } from '../types';
import { UserFormModal } from './UserFormModal';
import { UserRow } from './UserRow';

/**
 * Directorio interactivo de usuarios conectado a GET/POST/PATCH/DELETE /api/users.
 */
export function UsersDirectory() {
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
        err instanceof ApiError
          ? err.messages.join('. ')
          : 'No se pudo cargar la lista de usuarios desde NestJS',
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

  const handleOpenCreate = () => {
    setEditingUser(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (user: UserProfile) => {
    setEditingUser(user);
    setModalOpen(true);
  };

  const handleDelete = async (user: UserProfile) => {
    setDeletingId(user.id);
    try {
      await deleteUser(user.id);
      setUsers((prev) => prev.filter((item) => item.id !== user.id));
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.messages.join('. ')
          : 'No se pudo eliminar el usuario',
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleSaved = () => {
    void loadUsers(search);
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
              Fase 1: CRUD real contra NestJS + Prisma + Supabase PostgreSQL.
            </p>
          </div>

          <ActionButton
            variant="primary"
            size="sm"
            onClick={handleOpenCreate}
          >
            <UserPlus className="h-4 w-4" />
            Nuevo usuario
          </ActionButton>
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
          description={`${error}. Verifica que NestJS esté corriendo y que ya ejecutaste pnpm db:migrate con tus URLs de Supabase.`}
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
              : 'Crea tu primer perfil de Instagram para probar NestJS + DTOs + Supabase.'
          }
          action={
            !search.trim() ? (
              <ActionButton
                variant="primary"
                size="sm"
                onClick={handleOpenCreate}
              >
                <UserPlus className="h-4 w-4" />
                Crear primer usuario
              </ActionButton>
            ) : undefined
          }
        />
      ) : (
        <Card className="divide-y divide-ig-border overflow-hidden">
          {users.map((user) => (
            <UserRow
              key={user.id}
              user={user}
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

'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { Modal } from '@/components/ui/Modal';
import { TextArea } from '@/components/ui/TextArea';
import { TextInput } from '@/components/ui/TextInput';
import { ApiError } from '@/lib/api';
import { createUser, updateUser } from '../users.api';
import type { CreateUserInput, UserProfile } from '../types';

interface UserFormModalProps {
  open: boolean;
  onClose: () => void;
  user?: UserProfile | null;
  onSaved: (saved: UserProfile) => void;
}

interface FormState {
  username: string;
  email: string;
  fullName: string;
  bio: string;
  avatarUrl: string;
  website: string;
}

const EMPTY_FORM: FormState = {
  username: '',
  email: '',
  fullName: '',
  bio: '',
  avatarUrl: '',
  website: '',
};

/**
 * Modal único reutilizable tanto para crear como para editar un perfil.
 * Muestra directamente los mensajes de validación que devuelve NestJS.
 */
export function UserFormModal({
  open,
  onClose,
  user,
  onSaved,
}: UserFormModalProps) {
  const isEditing = Boolean(user);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;

    setErrors([]);
    if (user) {
      setForm({
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        bio: user.bio ?? '',
        avatarUrl: user.avatarUrl ?? '',
        website: user.website ?? '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [open, user]);

  const updateField = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setErrors([]);

    const payload: CreateUserInput = {
      username: form.username.trim(),
      email: form.email.trim(),
      fullName: form.fullName.trim(),
      ...(form.bio.trim() ? { bio: form.bio.trim() } : {}),
      ...(form.avatarUrl.trim() ? { avatarUrl: form.avatarUrl.trim() } : {}),
      ...(form.website.trim() ? { website: form.website.trim() } : {}),
    };

    try {
      const saved = user
        ? await updateUser(user.id, {
            ...payload,
            bio: form.bio.trim(),
            avatarUrl: form.avatarUrl.trim() || undefined,
            website: form.website.trim() || undefined,
          })
        : await createUser(payload);

      onSaved(saved);
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.messages);
      } else {
        setErrors([
          err instanceof Error ? err.message : 'Error inesperado al guardar',
        ]);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? `Editar @${user?.username}` : 'Crear nuevo usuario'}
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {errors.length > 0 && (
          <div className="rounded-lg border border-ig-like/30 bg-ig-like/10 p-3 space-y-1">
            {errors.map((message, index) => (
              <p key={index} className="text-xs text-ig-like">
                • {message}
              </p>
            ))}
          </div>
        )}

        <TextInput
          label="Username"
          name="username"
          placeholder="ej: lauren_dev"
          value={form.username}
          onChange={(e) => updateField('username', e.target.value)}
          required
        />

        <TextInput
          label="Correo electrónico"
          name="email"
          type="email"
          placeholder="ej: lauren@ejemplo.com"
          value={form.email}
          onChange={(e) => updateField('email', e.target.value)}
          required
        />

        <TextInput
          label="Nombre completo"
          name="fullName"
          placeholder="ej: Lauren Arica"
          value={form.fullName}
          onChange={(e) => updateField('fullName', e.target.value)}
          required
        />

        <TextArea
          label="Biografía"
          name="bio"
          rows={3}
          maxLength={150}
          currentLength={form.bio.length}
          placeholder="Cuéntanos sobre ti (máx. 150 caracteres)"
          value={form.bio}
          onChange={(e) => updateField('bio', e.target.value)}
        />

        <TextInput
          label="Avatar URL (opcional)"
          name="avatarUrl"
          type="url"
          placeholder="https://..."
          value={form.avatarUrl}
          onChange={(e) => updateField('avatarUrl', e.target.value)}
        />

        <TextInput
          label="Sitio web (opcional)"
          name="website"
          type="url"
          placeholder="https://github.com/..."
          value={form.website}
          onChange={(e) => updateField('website', e.target.value)}
        />

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-ig-border">
          <ActionButton variant="secondary" size="sm" onClick={onClose}>
            Cancelar
          </ActionButton>
          <ActionButton
            type="submit"
            variant="primary"
            size="sm"
            disabled={submitting}
          >
            {submitting
              ? 'Guardando...'
              : isEditing
                ? 'Guardar cambios'
                : 'Crear usuario'}
          </ActionButton>
        </div>
      </form>
    </Modal>
  );
}

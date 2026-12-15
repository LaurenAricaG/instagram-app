'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { FormErrorAlert } from '@/components/ui/FormErrorAlert';
import { Modal } from '@/components/ui/Modal';
import { TextArea } from '@/components/ui/TextArea';
import { TextInput } from '@/components/ui/TextInput';
import { getErrorMessages } from '@/lib/api';
import { updatePost } from '../posts.api';
import type { PostItem } from '../types';

interface EditPostModalProps {
  open: boolean;
  post: PostItem | null;
  onClose: () => void;
  onSaved: (updated: PostItem) => void;
}

/**
 * Modal reutilizable para editar caption y ubicación de una publicación propia.
 */
export function EditPostModal({
  open,
  post,
  onClose,
  onSaved,
}: EditPostModalProps) {
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    if (!open || !post) return;
    setErrors([]);
    setCaption(post.caption ?? '');
    setLocation(post.location ?? '');
  }, [open, post]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!post) return;

    setSubmitting(true);
    setErrors([]);

    try {
      const updated = await updatePost(post.id, {
        caption: caption.trim(),
        location: location.trim(),
      });
      onSaved(updated);
      onClose();
    } catch (err) {
      setErrors(getErrorMessages(err, 'No se pudo actualizar la publicación'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Editar publicación">
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <FormErrorAlert errors={errors} />

        <TextArea
          label="Pie de foto"
          name="caption"
          rows={4}
          maxLength={2200}
          currentLength={caption.length}
          placeholder="Escribe una descripción..."
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
        />

        <TextInput
          label="Ubicación"
          name="location"
          maxLength={100}
          placeholder="ej: Lima, Perú"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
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
            {submitting ? 'Guardando...' : 'Guardar cambios'}
          </ActionButton>
        </div>
      </form>
    </Modal>
  );
}
